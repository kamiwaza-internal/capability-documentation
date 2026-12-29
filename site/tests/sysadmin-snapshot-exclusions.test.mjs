import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtempSync, mkdirSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {test} from 'node:test';
import {pathToFileURL} from 'node:url';
import {readHistoricalSnapshot} from '../scripts/read-historical-snapshot.mjs';
import {readVerificationSnapshots} from '../scripts/stage-verification-snapshots.mjs';
import {fetchValueStreamSnapshot, snapshotRelease} from '../src/value-stream-snapshot.mjs';

const stream = 'SysAdmin:Manage-Users-and-Access-Control';
const operator = 'Operator:VS4';
const release = '1.4.3';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const digest = value => sha256(JSON.stringify(value));

function pinned(snapshot) {
  const bytes = Buffer.from(JSON.stringify(snapshot));
  return {bytes, pin: {snapshotId: snapshot.recipeMap.snapshot, sha256: sha256(bytes)}};
}

function readPinned(snapshot) {
  const {bytes, pin} = pinned(snapshot);
  return readHistoricalSnapshot(bytes, pin);
}

function fixture({exclusions, partial = false, version = release, parent = stream} = {}) {
  const title = 'Synthetic ' + parent;
  const ids = parent === operator ? ['rebac-decisions-sdk'] : ['local-user-administration-sdk', 'personal-access-token-lifecycle-sdk', 'session-revocation-sdk'];
  const capabilities = ids.map(id => ({id, title: id}));
  const omitted = parent === operator ? 0 : 1;
  const recipes = capabilities.map(({id}, index) => ({
    id: parent + ':' + id, title: id, definitionRevision: 1, definitionSha256: digest(id),
    sourceCommit: '1'.repeat(40),
    steps: [{
      id: 'journey', links: [{capabilityId: id, role: 'verifies'}],
      scenarios: index === 1 ? ['pat-inventory', 'pat-revocation'] : [id],
    }],
  }));
  const snapshot = {
    schema: 'public-value-stream-snapshot.v1', publishedAt: '2026-12-14T00:00:00Z',
    recipeMap: {
      schema: 'public-release-recipe-map.v1', release: version, coreRevision: '2'.repeat(40),
      sourceStreamCount: 1, streams: [{id: parent, title, recipes}],
    },
    capabilities,
    recipeVerifications: recipes.filter((_, index) => !partial || index !== omitted).map(recipe => ({
      id: recipe.id, revision: recipe.definitionRevision, recipeSha256: recipe.definitionSha256,
      scope: 'Synthetic SDK fixture only', limits: ['Excludes live evidence'],
    })),
    valueStreamVerification: {
      counts: {parents: 1, passed: partial ? 0 : 1, failed: 0, incomplete: partial ? 1 : 0, not_run: 0, undefined: 0},
      passed: partial ? [] : [{id: parent, title}],
    },
    ...(exclusions === undefined ? {} : {exclusions}),
  };
  snapshot.recipeMap.snapshot = 'postgres-' + digest(snapshot).slice(0, 24);
  return snapshot;
}

test('legacy snapshots preserve identity, dates, counts and recipe credit without exclusions', () => {
  for (const input of [fixture(), fixture({partial: true}), fixture({version: '1.4.2'}), fixture({parent: operator})]) {
    const view = snapshotRelease(input);
    assert.equal(Object.hasOwn(view, 'exclusions'), false);
    assert.deepEqual(readHistoricalSnapshot(pinned(input).bytes), view);
    assert.deepEqual(readPinned(input), view);
    assert.equal(view.recipeSnapshotId, input.recipeMap.snapshot);
    assert.equal(view.publishedAt, input.publishedAt);
    assert.deepEqual(view.valueStreamVerification, input.valueStreamVerification);
    assert.deepEqual(view.recipes.flatMap(({releaseVerification}) => releaseVerification?.id ?? []),
      input.recipeVerifications.map(({id}) => id));
  }
});

test('pinned native exclusions preserve each historical stream and its verdicts', () => {
  for (const parent of [stream, operator]) {
    for (const partial of [false, true]) {
      const input = fixture({parent, partial, exclusions: ['Live evidence']});
      const legacy = snapshotRelease(fixture({parent, partial}));
      const view = readPinned(input);
      assert.equal(view.recipeSnapshotId, input.recipeMap.snapshot);
      assert.equal(view.snapshotPath, '/verification/value-streams/' + release + '/' + view.recipeSnapshotId + '.json');
      assert.equal(view.publishedAt, legacy.publishedAt);
      assert.equal(view.recipeCoreRevision, legacy.recipeCoreRevision);
      assert.deepEqual(view.exclusions, ['Live evidence']);
      assert.deepEqual(view.valueStreamVerification, legacy.valueStreamVerification);
      assert.deepEqual(view.recipes.map(recipe => recipe.releaseVerification?.id),
        legacy.recipes.map(recipe => recipe.releaseVerification?.id));
      assert.ok(view.recipes.every(recipe => recipe.parentId === parent));
    }
    assert.deepEqual(readPinned(fixture({parent, exclusions: []})).exclusions, []);
  }
});

test('native exclusions are disabled for unpinned fetch and file readback', async t => {
  const temporary = mkdtempSync(join(tmpdir(), 'historical-exclusions-'));
  t.after(() => rmSync(temporary, {recursive: true, force: true}));
  const directory = join(temporary, release);
  mkdirSync(directory);
  const input = fixture({parent: operator, exclusions: ['Live evidence']});
  const {bytes} = pinned(input);
  assert.throws(() => readHistoricalSnapshot(bytes), /Unexpected or missing fields/);
  await assert.rejects(fetchValueStreamSnapshot(undefined, async () => ({ok: true, json: async () => input})),
    /Unexpected or missing fields/);
  const legacy = fixture({parent: operator});
  const point = snapshot => {
    const sid = snapshot.recipeMap.snapshot;
    writeFileSync(join(directory, sid + '.json'), JSON.stringify(snapshot));
    writeFileSync(join(directory, 'current.txt'), sid + '\n');
  };
  const files = pathToFileURL(temporary + '/');
  point(legacy);
  const [readback] = readVerificationSnapshots(files);
  assert.deepEqual(readback.current.entry, snapshotRelease(legacy));
  point(input);
  assert.throws(() => readVerificationSnapshots(files), /Unexpected or missing fields/);
});

test('stale IDs, swapped stream pins, changed bytes and incomplete pins hold', () => {
  for (const parent of [stream, operator]) {
    const snapshot = fixture({parent, exclusions: ['Live evidence']});
    const {bytes, pin} = pinned(snapshot);
    const other = pinned(fixture({parent: parent === stream ? operator : stream, exclusions: ['Live evidence']}));
    assert.throws(() => readHistoricalSnapshot(bytes, {...pin, snapshotId: other.pin.snapshotId}), /identity mismatch/);
    assert.throws(() => readHistoricalSnapshot(bytes, other.pin), /differ from the frozen Git\/Kit input/);
    assert.throws(() => readHistoricalSnapshot(bytes, {snapshotId: pin.snapshotId}), /Unexpected or missing fields/);
    snapshot.exclusions = [];
    assert.throws(() => readHistoricalSnapshot(pinned(snapshot).bytes, pin), /differ from the frozen Git\/Kit input/);
  }
});

test('unknown fields and private metadata are rejected with and without exclusions', () => {
  for (const exclusions of [undefined, ['Live evidence']]) {
    for (const location of ['snapshot', 'recipe map', 'verdict']) {
      const input = fixture({exclusions});
      const target = {'snapshot': input, 'recipe map': input.recipeMap, 'verdict': input.recipeVerifications[0]}[location];
      target.unknown = 'private-canary';
      assert.throws(() => readPinned(input), /Unexpected or missing fields/);
    }
  }
});

test('exclusions reject private text, objects, unknown labels, duplicates and other streams', () => {
  for (const exclusions of [null, 'Live evidence', [null], [{label: 'Live evidence'}],
    ['/tmp/private-token'], ['https://internal.invalid/run'], ['Unknown label'], ['Live evidence', 'Live evidence']]) {
    assert.throws(() => readPinned(fixture({exclusions})), /Invalid list|Unsupported snapshot exclusion/);
  }
  assert.throws(() => readPinned(fixture({exclusions: [], version: '1.4.2'})), /limited to the/);
  assert.throws(() => readPinned(fixture({exclusions: [], parent: 'SysAdmin:Other'})), /Invalid parent value stream ID/);
});

test('the historical reader holds a combined stream inventory', () => {
  const input = fixture({exclusions: [], partial: true});
  const extra = fixture({parent: operator, partial: true});
  input.recipeMap.streams.push(...extra.recipeMap.streams);
  input.recipeMap.sourceStreamCount = 2;
  input.valueStreamVerification.counts.parents = 2;
  input.valueStreamVerification.counts.incomplete = 2;
  input.capabilities.push(...extra.capabilities);
  assert.throws(() => readPinned(input), /limited to the/);
});
