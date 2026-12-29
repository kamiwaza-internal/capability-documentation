import assert from 'node:assert/strict';
import {mkdtempSync, readdirSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readableVerificationReport} from '../scripts/readable-verification-report.mjs';
import {releaseMapRecipes, validateReleaseRecipeMap} from '../scripts/release-recipe-map.mjs';
import {proofSnapshotId, readVerificationSnapshots, verificationKit} from '../scripts/stage-verification-snapshots.mjs';
import {test} from 'node:test';
import {zipMembers} from '../scripts/check-release-corpus.mjs';
import {streamInventory} from '../src/value-stream-map.mjs';
import {currentSnapshotPath, fetchPublishedNightly, fetchValueStreamSnapshot, mergeVerificationReleases, nightlySnapshotPath, snapshotRelease, withBundledCapabilityDetails} from '../src/value-stream-snapshot.mjs';

const read = name => JSON.parse(readFileSync(new URL('../data/' + name, import.meta.url)));
const projection = (rows, fields) => rows.map(row => Object.fromEntries(fields.map(key => [key, row[key]])));

test('1.5 scoped SDK recipes preserve scenario and claim boundaries against stale replay credit', () => {
  const mapping = JSON.parse(readFileSync(new URL('../../verification/release-mappings/1.5.0.json', import.meta.url)));
  const recipes = releaseMapRecipes(mapping);
  // SDK 3d0fb22ad847920a70eef915e78dc4da42324435, tests/e2e/capability_map.yaml
  // and tests/e2e/scoped/workload-identity-134.yaml for scoped workload discovery.
  const expected = [
    ['Analyst:VS2:run-now-managed-ingest', 'run-now-ingestion-requester-ownership-pollable-job-and-managed-dde-trigger',
      ['ingestion.scheduled-ingest']],
    ['SysAdmin:Manage-Users-and-Access-Control:projected-workload-discovery',
      'scoped-projected-workload-attested-discovery-and-anonymous-refusal', ['delegation.workload-identity-and-attestation']],
    ['Operator:VS1:owned-external-models', 'owned-external-models-discover-register-serve-and-retire', []],
    ['Operator:VS1:tenant-two-device-vllm', 'tenant-nvidia-vllm-two-device-same-node-serving-peer-topology-refusal-and-cleanup',
      ['models.tensor-parallel-serving']],
  ];
  for (const [id, scenario, verifies] of expected) {
    const matches = recipes.filter(recipe => recipe.id === id);
    assert.equal(matches.length, 1, id);
    const [recipe] = matches;
    assert.deepEqual(recipe.steps.map(step => [step.id, step.scenarios]), [['complete-native-journey', [scenario]]], id);
    assert.deepEqual(recipe.reviewedVerifies, verifies, id);
    assert.deepEqual(recipe.capabilityIds, verifies.length ? verifies : ['models.external-endpoints'], id);
    const digest = 'a'.repeat(64);
    const pinned = {...recipe, definitionSha256: digest};
    const map = {...mapping, streams: [{recipes: [pinned]}]};
    const verdict = {id, revision: recipe.definitionRevision, recipeSha256: digest};
    const credit = row => releaseMapRecipes(map, {id: 'replay', recipeVerifications: [row]})[0].releaseVerification;
    assert.equal(credit({...verdict, revision: verdict.revision + 1}), null, id);
    assert.equal(credit({...verdict, recipeSha256: 'b'.repeat(64)}), null, id);
    assert.deepEqual(credit(verdict), {...verdict, snapshotId: 'replay'}, id);
  }
});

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

test('accepts value-stream row scenario ids in a recipe step and still refuses unsafe ones', () => {
  // ENG-20606: Kajiya's UI journeys record scenarios such as Analyst:VS1/row-22.
  const snapshot = publishedSnapshot();
  snapshot.recipeMap.streams[0].recipes[0].steps[0].scenarios = ['Analyst:VS1/row-22', 'Analyst:VS2/row-6-m365'];
  assert.doesNotThrow(() => snapshotRelease(snapshot));
  for (const unsafe of ['/Analyst:VS1/row-22', ':row-22', 'Analyst:VS1/row 22', 'Analyst:VS1/row-22\n']) {
    const refused = publishedSnapshot();
    refused.recipeMap.streams[0].recipes[0].steps[0].scenarios = [unsafe];
    assert.throws(() => snapshotRelease(refused), /Invalid scenario identifier/);
  }
});

function renameStream(snapshot, to) {
  const stream = snapshot.recipeMap.streams[0];
  const from = stream.id;
  const rename = value => value === from || value.startsWith(from + ':') ? to + value.slice(from.length) : value;
  stream.id = to;
  for (const recipe of stream.recipes) recipe.id = rename(recipe.id);
  for (const row of [...snapshot.recipeVerifications, ...snapshot.valueStreamVerification.passed]) row.id = rename(row.id);
  return stream;
}

test('a missing reviewed release cannot fall back to a legacy inventory', () => {
  const snapshot = publishedSnapshot();
  snapshot.recipeMap.release = '999.999.999';
  assert.throws(() => snapshotRelease(snapshot), /Missing reviewed release mapping/);
  snapshot.recipeMap.release = '1.4.0';
  assert.equal(snapshotRelease(snapshot).release, '1.4.0');
});

test('accepts Linear-inventory parent stream IDs and groups their recipes under the full parent', () => {
  const snapshot = publishedSnapshot();
  snapshot.recipeMap.release = '1.3.0'; // Legacy release without a reviewed mapping.
  const stream = renameStream(snapshot, 'Linear:P-EXT-849:extension-development');
  const groups = streamInventory({recipes: snapshotRelease(snapshot).recipes});
  assert.deepEqual(groups.find(group => group.id === stream.id).recipes.map(recipe => recipe.id),
    stream.recipes.map(recipe => recipe.id));
  const bad = publishedSnapshot();
  bad.recipeMap.release = snapshot.recipeMap.release;
  renameStream(bad, 'Linear:extension-development');
  assert.throws(() => snapshotRelease(bad), /Invalid parent value stream ID/);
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

test('keeps earlier staged releases visible after another release becomes current', () => {
  const older = {release: '1.4.2', publishedAt: '2026-12-02T00:00:00Z'};
  const next = {release: '1.4.3', publishedAt: '2026-12-03T00:00:00Z'};
  const bundled = {release: '1.4.1'};
  assert.deepEqual(mergeVerificationReleases([older], next, [bundled]), [next, older, bundled]);
  assert.deepEqual(mergeVerificationReleases([older, next], null, [bundled]), [next, older, bundled]);
});

function verificationInput(t) {
  const root = mkdtempSync(join(tmpdir(), 'pages-verification-'));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  const snapshot = read('verification-snapshots/1.4.2/postgres-1dac4fd0b6d635714bab4176.json');
  const folder = join(root, snapshot.recipeMap.release);
  mkdirSync(folder);
  function save(id, snapshot) {
    snapshot.recipeMap.snapshot = id;
    writeFileSync(join(folder, id + '.json'), JSON.stringify(snapshot));
  }
  return {
    root: pathToFileURL(root + '/'),
    snapshot,
    save,
    point: id => writeFileSync(join(folder, 'current.txt'), id + '\n'),
  };
}

test('rejects a current pointer older than another approved snapshot in that release', t => {
  const {root, snapshot, save, point} = verificationInput(t);
  const older = 'postgres-' + '1'.repeat(24);
  const newer = 'postgres-' + '2'.repeat(24);
  save(older, snapshot);
  save(newer, {...snapshot, publishedAt: new Date(Date.parse(snapshot.publishedAt) + 1000).toISOString()});
  point(newer);
  assert.equal(readVerificationSnapshots(root)[0].current.entry.recipeSnapshotId, newer);
  point(older);
  assert.throws(() => readVerificationSnapshots(root), /older than a retained snapshot/);
});

test('rejects internal links in prose before it reaches public Pages', t => {
  const {root, snapshot, save, point} = verificationInput(t);
  const id = 'postgres-' + '1'.repeat(24);
  snapshot.recipeVerifications[0].scope = 'See https://github.com/kamiwaza-internal/example';
  save(id, snapshot);
  point(id);
  assert.throws(() => readVerificationSnapshots(root), /Private text in a public verification snapshot/);
});

test('ENG-22325 requires mapped proof and archives the exact approved snapshot with a readable report', () => {
  const pointer = readFileSync(new URL('../data/verification-snapshots/1.4.4/current.txt', import.meta.url), 'utf8').trim();
  const snapshot = read('verification-snapshots/1.4.4/' + pointer + '.json');
  snapshot.schema = 'public-value-stream-snapshot.v2';
  snapshot.recipeMap.snapshot = 'postgres-' + 'a'.repeat(24);
  snapshot.releaseIdentitySha256 = 'b'.repeat(64);
  const definitions = new Map(snapshot.recipeMap.streams.flatMap(stream => stream.recipes.map(recipe => [recipe.id, recipe])));
  snapshot.recipeEvidence = snapshot.recipeVerifications.map(({id}) => ({
    id, attemptSha256: 'c'.repeat(64), source: 'kajiya', basis: 'recorded',
    originalMappingCommit: 'd'.repeat(40), evaluatedMappingCommit: 'd'.repeat(40),
    observedAt: '2026-11-24T00:00:00Z', evaluatedAt: '2026-11-25T00:00:00Z',
    checks: definitions.get(id).steps.flatMap(step => step.scenarios.map(scenario => ({
      stepId: step.id, scenario, passedChecks: 1,
    }))),
  }));
  snapshot.recipeMap.snapshot = proofSnapshotId(snapshot);
  const raw = JSON.stringify(snapshot);
  const archive = zipMembers(verificationKit({entry: snapshotRelease(snapshot), raw}));
  assert.deepEqual([...archive.keys()].sort(),
    ['AGENTS.md', 'README.md', 'SHA256SUMS', 'results.md', 'results.pdf', 'verification.json']);
  assert.equal(archive.get('verification.json').toString(), raw);
  assert.match(archive.get('results.md').toString(), /Observed 2026-11-24T00:00:00Z/);
  assert.match(archive.get('results.md').toString(), /c{64}/);
  assert.match(archive.get('SHA256SUMS').toString(), /results\.md/);
  const root = mkdtempSync(join(tmpdir(), 'recipe-proof-'));
  try {
    const release = join(root, snapshot.recipeMap.release);
    mkdirSync(release);
    const file = join(release, snapshot.recipeMap.snapshot + '.json');
    writeFileSync(join(release, 'current.txt'), snapshot.recipeMap.snapshot + '\n');
    writeFileSync(file, raw);
    assert.equal(readVerificationSnapshots(pathToFileURL(root + '/')).length, 1);
    const changed = structuredClone(snapshot);
    changed.recipeEvidence[0].attemptSha256 = 'e'.repeat(64);
    writeFileSync(file, JSON.stringify(changed));
    assert.throws(() => readVerificationSnapshots(pathToFileURL(root + '/')), /must bind the approved recipe evidence/);
  } finally {
    rmSync(root, {recursive: true, force: true});
  }
  assert.throws(() => snapshotRelease({...snapshot, recipeEvidence: []}), /Missing recipe evidence/);
  snapshot.recipeEvidence[0].checks[0].scenario = 'unmapped';
  assert.throws(() => snapshotRelease(snapshot), /Recipe evidence does not cover the mapped steps/);
});

test('readable reports from approved 1.4.x snapshots are deterministic', () => {
  const releases = readVerificationSnapshots().filter(record => record.release.startsWith('1.4.'));
  assert.ok(releases.length > 0);
  for (const {current} of releases) {
    if (!current.entry.recipeEvidence) continue;
    const first = readableVerificationReport(current.entry);
    assert.deepEqual(readableVerificationReport(current.entry), first);
    assert.match(first.md, /## What we verified/);
    assert.match(first.md, /## What remains unverified/);
    assert.match(first.md, /one eligible run must pass every required check/);
    assert.doesNotMatch(first.md, /Attempt seal SHA-256/);
  }
});

const mappings = new URL('../../verification/release-mappings/', import.meta.url);
for (const file of readdirSync(mappings).filter(name => name.endsWith('.json'))) {
  test(file + ' retains exact recipe parents across persona changes', () => {
    const definition = JSON.parse(readFileSync(new URL(file, mappings)));
    const {release, coreRevision, streams} = definition;
    const capabilities = new Set();
    for (const recipe of streams.flatMap(stream => stream.recipes)) {
      delete recipe.predecessor;
      recipe.sourceCommit = 'a'.repeat(40);
      recipe.definitionSha256 = 'b'.repeat(64);
      for (const step of recipe.steps) for (const link of step.links) capabilities.add(link.capabilityId);
    }
    const map = {schema: 'public-release-recipe-map.v1', release, coreRevision, streams,
      snapshot: 'fixture', sourceStreamCount: streams.length};
    const publication = {releaseStamps: [{id: map.snapshot, version: release, publicationRevision: 1,
      source: {ref: 'v' + release, sourceRevision: coreRevision}, recipeVerifications: [],
      capabilities: Array.from(capabilities, id => ({id, disposition: 'included'}))}]};
    assert.equal(validateReleaseRecipeMap(map, publication), map);
    const [first, second] = streams;
    first.recipes[0].id = first.id + ':unreviewed';
    assert.throws(() => validateReleaseRecipeMap(map, publication), /Invalid release recipe ID/);
    if (second) {
      first.recipes[0] = second.recipes[0];
      assert.throws(() => validateReleaseRecipeMap(map, publication), /Invalid release recipe ID/);
    }
    first.id = 'Unknown:VS1';
    assert.throws(() => validateReleaseRecipeMap(map, publication), /Invalid parent value stream ID/);
  });
}
