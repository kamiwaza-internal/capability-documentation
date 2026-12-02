import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {currentSnapshotPath, fetchPublishedNightly, fetchValueStreamSnapshot, nightlySnapshotPath, snapshotRelease, withBundledCapabilityDetails} from '../src/value-stream-snapshot.mjs';

const read = name => JSON.parse(readFileSync(new URL('../data/' + name, import.meta.url)));
const projection = (rows, fields) => rows.map(row => Object.fromEntries(fields.map(key => [key, row[key]])));

test('reads nightly status from the authenticated site origin', async () => {
  const expected = {schema: 'published-kajiya-nightly.v1', completedAt: '2026-12-02T00:00:01Z', result: 'passed'};
  const request = async (path, options) => {
    assert.equal(path, nightlySnapshotPath);
    assert.equal(options.redirect, 'error');
    return {ok: true, json: async () => expected};
  };
  assert.deepEqual(await fetchPublishedNightly(undefined, request), expected);
  await assert.rejects(fetchPublishedNightly(undefined, async () => ({ok: false})), /unavailable/);
});
function publishedSnapshot() {
  const recipeMap = read('release-recipe-map-1.4.1.json');
  const replays = read('publication.json').releaseStamps.filter(row => row.version === recipeMap.release);
  const replay = replays.reduce((a, b) => a.publicationRevision > b.publicationRevision ? a : b);
  recipeMap.snapshot = replay.id;
  return {
    schema: 'public-value-stream-snapshot.v1', publishedAt: '2026-11-25T00:00:00Z', recipeMap,
    capabilities: projection(replay.capabilities.filter(row => row.disposition === 'included'), ['id'])
      .map(row => ({...row, title: row.id})),
    recipeVerifications: projection(replay.recipeVerifications, ['id', 'revision', 'recipeSha256', 'scope', 'limits']),
    valueStreamVerification: {
      counts: replay.valueStreamVerification.counts, passed: projection(replay.valueStreamVerification.passed, ['id', 'title']),
    },
  };
}

test('reads the approved current snapshot from the site origin and links to its immutable source', async () => {
  const snapshot = publishedSnapshot();
  const loaded = await fetchValueStreamSnapshot(undefined, async (path, options) => {
    assert.equal(path, currentSnapshotPath);
    assert.equal(options.cache, 'no-cache');
    assert.equal(options.redirect, 'error');
    return {ok: true, json: async () => snapshot};
  });
  assert.equal(loaded.release, '1.4.1');
  assert.equal(loaded.valueStreamVerification.counts.passed, snapshot.valueStreamVerification.passed.length);
  assert.equal(loaded.recipes.filter(row => row.releaseVerification).length, snapshot.recipeVerifications.length);
  assert.equal(loaded.snapshotPath, '/verification/value-streams/1.4.1/' + snapshot.recipeMap.snapshot + '.json');
});

test('rejects unavailable endpoints and recipe verdicts that are not bound to the map', async () => {
  await assert.rejects(fetchValueStreamSnapshot(undefined, async () => ({ok: false})), /unavailable/);
  const snapshot = publishedSnapshot();
  snapshot.recipeVerifications[0].recipeSha256 = '0'.repeat(64);
  assert.throws(() => snapshotRelease(snapshot));
});

test('attaches bundled capability details only for the exact release snapshot and Core', () => {
  const live = snapshotRelease(publishedSnapshot());
  const original = live.capabilities[0];
  const details = [{label: 'Scoped release replay status', value: 'failed'}];
  const bundled = {...live, capabilities: [{...original, details}]};
  assert.deepEqual(withBundledCapabilityDetails(live, [bundled]).capabilities[0].details, details);
  assert.equal(withBundledCapabilityDetails(live, [{...bundled, recipeSnapshotId: 'older'}]), live);
  assert.equal(withBundledCapabilityDetails(live, [{...bundled, recipeCoreRevision: '0'.repeat(40)}]), live);
  assert.equal(withBundledCapabilityDetails(live, [{...bundled, release: '1.4.0'}]), live);
});
