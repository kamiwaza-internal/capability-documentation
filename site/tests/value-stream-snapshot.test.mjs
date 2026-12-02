import assert from 'node:assert/strict';
import {generateKeyPairSync} from 'node:crypto';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {test} from 'node:test';
import {currentSnapshotPath, fetchPublishedNightly, fetchPublishedSnapshot, fetchValueStreamSnapshot, latestPublishedSnapshot, snapshotFeed, snapshotRelease, withBundledCapabilityDetails} from '../src/value-stream-snapshot.mjs';
import {publishVerificationFeed} from '../scripts/publish-verification-feed.mjs';
import {verifiedFeedRecord} from '../src/verification-feed-signature.mjs';

const read = name => JSON.parse(readFileSync(new URL('../data/' + name, import.meta.url)));
const projection = (rows, fields) => rows.map(row => Object.fromEntries(fields.map(key => [key, row[key]])));
const unsignedFixture = (_, record) => record;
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

test('a second live read sees newly published results without a site rebuild', async () => {
  let snapshot = publishedSnapshot();
  const fetchPublished = async (url, options) => {
    if (url === currentSnapshotPath) return {ok: false};
    assert.equal(url, snapshotFeed + currentSnapshotPath);
    assert.equal(options.credentials, 'omit');
    return {ok: true, json: async () => snapshot};
  };
  const first = await fetchPublishedSnapshot(undefined, fetchPublished, unsignedFixture);
  snapshot = {...snapshot, publishedAt: '2026-12-01T01:10:00Z'};
  const refreshed = await fetchPublishedSnapshot(undefined, fetchPublished, unsignedFixture);
  assert.notEqual(first.publishedAt, refreshed.publishedAt);
  assert.match(refreshed.snapshotPath, /^https:\/\/raw\.githubusercontent\.com\//);
});

test('an unavailable live feed uses the same-origin fallback', async () => {
  const visited = [];
  const recovered = await fetchPublishedSnapshot(undefined, async url => {
    visited.push(url);
    return {ok: url === currentSnapshotPath, json: async () => publishedSnapshot()};
  });
  assert.deepEqual(visited, [snapshotFeed + currentSnapshotPath, currentSnapshotPath]);
  assert.equal(recovered.release, '1.4.1');
});

test('a cached feed cannot override a newer snapshot on the site origin', async () => {
  const older = publishedSnapshot();
  const newer = {...older, publishedAt: '2026-12-02T01:10:00Z'};
  const loaded = await fetchPublishedSnapshot(undefined, async url => ({
    ok: true, json: async () => url === currentSnapshotPath ? newer : older,
  }), unsignedFixture);
  assert.equal(loaded.publishedAt, newer.publishedAt);
  assert.ok(loaded.snapshotPath.startsWith(currentSnapshotPath.replace('current.json', '')));
});

test('refreshes keep the latest release and publication during a fallback', () => {
  const latest = {release: '1.4.10', publishedAt: '2026-12-01T01:10:00Z'};
  assert.equal(latestPublishedSnapshot(latest, {...latest, publishedAt: '2026-11-30T01:10:00Z'}), latest);
  assert.equal(latestPublishedSnapshot(latest, {...latest, release: '1.4.9'}), latest);
  const newerFraction = {...latest, publishedAt: '2026-12-02T01:10:00.100002Z'};
  assert.equal(latestPublishedSnapshot(newerFraction, {...latest, publishedAt: '2026-12-02T01:10:00.100001Z'}), newerFraction);
  const next = {...latest, publishedAt: '2026-12-02T01:10:00Z'};
  assert.equal(latestPublishedSnapshot(latest, next), next);
});

test('publishing a good nightly advances only the pre-release feed', async () => {
  const root = mkdtempSync(join(tmpdir(), 'verification-feed-'));
  const snapshot = publishedSnapshot();
  const {privateKey, publicKey} = generateKeyPairSync('ec', {namedCurve: 'prime256v1'});
  const verify = (path, envelope) => verifiedFeedRecord(path, envelope, publicKey.export({format: 'jwk'}));
  const nightly = {schema: 'published-kajiya-nightly.v1', result: 'passed',
    completedAt: '2026-12-01T19:15:00.100002Z'};
  try {
    publishVerificationFeed(root, {snapshot}, privateKey);
    publishVerificationFeed(root, {nightly}, privateKey);
    publishVerificationFeed(root, {nightly: {...nightly, completedAt: '2026-11-30T12:00:00Z'}}, privateKey);
    publishVerificationFeed(root, {nightly: {...nightly, completedAt: '2026-12-01T19:15:00.100001Z'}}, privateKey);
    const envelope = JSON.parse(readFileSync(root + currentSnapshotPath));
    assert.deepEqual(await verify(currentSnapshotPath, envelope), snapshot);
    await assert.rejects(verify('/wrong-path', envelope), /signature is invalid/);
    await assert.rejects(verify(currentSnapshotPath, {...envelope, record: {...envelope.record, publishedAt: '2026-12-02T00:00:00Z'}}), /signature is invalid/);
    const latest = await fetchPublishedNightly(undefined, async url => ({
      ok: true, json: async () => JSON.parse(readFileSync(root + url.slice(snapshotFeed.length))),
    }), verify);
    assert.deepEqual(latest, nightly);
    assert.throws(() => publishVerificationFeed(root, {nightly: {...nightly, result: 'failed'}}), /Unsupported/);
    assert.throws(() => publishVerificationFeed(root, {nightly: {...nightly, internalRunId: '1234'}}));
    assert.throws(() => publishVerificationFeed(root, {snapshot: {...snapshot, recipeMap: {...snapshot.recipeMap, snapshot: 'current'}}}), /Reserved/);
    assert.throws(() => publishVerificationFeed(root, {
      snapshot: {...snapshot, publishedAt: '2026-12-01T19:16:00Z'},
    }, privateKey), /immutable/);
  } finally {
    rmSync(root, {recursive: true, force: true});
  }
});
