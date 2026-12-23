import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {pathToFileURL} from 'node:url';
import {groundingIndex, readVerificationSnapshots} from '../scripts/stage-verification-snapshots.mjs';
import {verificationDownloadPath} from '../src/value-stream-snapshot.mjs';
import {verifyGroundingDownloads, verifyReplayDownloads} from '../scripts/verify-grounding-downloads.mjs';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'grounding-'));
  t.after(() => rmSync(dir, {recursive: true, force: true}));
  const out = pathToFileURL(dir + '/');
  const releases = readVerificationSnapshots();
  for (const {current: {entry}} of releases) {
    const path = verificationDownloadPath(entry);
    mkdirSync(join(dir, 'verification/value-streams', entry.release), {recursive: true});
    writeFileSync(join(dir, path), 'kit ' + entry.recipeSnapshotId);
  }
  return {out, releases};
}

test('discovery pins only the approved current pointer and the same kit as the release card', t => {
  const {out, releases} = fixture(t);
  const index = groundingIndex(releases, out);
  assert.equal(index.schema, 'capability-grounding-index.v1');
  assert.equal(index.versions.length, releases.length);
  for (const {current: {entry, raw}} of releases) {
    const row = index.versions.find(v => v.version === entry.release);
    assert.equal(row.snapshot, entry.recipeSnapshotId);
    assert.equal(row.publishedAt, entry.publishedAt);
    assert.deepEqual(row.json, {path: entry.snapshotPath, sha256: digest(raw)});
    assert.deepEqual(row.zip, {path: verificationDownloadPath(entry), sha256: digest('kit ' + row.snapshot)});
    const recipes = JSON.parse(raw).recipeMap.streams.flatMap(stream => stream.recipes);
    for (const {id, steps, definitionRevision, definitionSha256} of recipes) {
      const operation = row.operations.find(op => op.id === id);
      assert.deepEqual(operation.steps, steps);
      assert.equal(operation.definitionRevision, definitionRevision);
      assert.equal(operation.definitionSha256, definitionSha256);
      assert.ok(!Object.hasOwn(operation, 'releaseVerification'));
    }
  }
});

test('release discovery uses numeric versions even when a backfill is newer', t => {
  const {out, releases} = fixture(t);
  const records = ['1.9.0', '1.10.0', '1.9.12'].map(release => ({
    current: {...releases[0].current, entry: {...releases[0].current.entry, release,
      snapshotPath: '/verification/value-streams/' + release + '/test.json',
      publishedAt: release === '1.10.0' ? '2026-01-01' : '2026-02-01', recipeEvidence: null}},
  }));
  for (const {current: {entry}} of records) {
    const file = new URL(verificationDownloadPath(entry).slice(1), out);
    mkdirSync(new URL('.', file), {recursive: true});
    writeFileSync(file, entry.release);
  }
  const {versions} = groundingIndex(records, out);
  assert.deepEqual(versions.map(row => row.version), ['1.10.0', '1.9.12', '1.9.0']);
  for (const {version, zip} of versions) assert.equal(zip.sha256, digest(version));
});

test('missing kit fails discovery rather than silently selecting an older release', t => {
  const {out, releases} = fixture(t);
  rmSync(new URL(verificationDownloadPath(releases.at(-1).current.entry).slice(1), out));
  assert.throws(() => groundingIndex(releases, out), {code: 'ENOENT'});
});

test('installed skill preserves procurement, solution-fit, privacy and evidence boundaries', () => {
  const root = '../../plugins/capability-grounding/';
  const plugin = JSON.parse(read(root + '.claude-plugin/plugin.json'));
  const marketplace = JSON.parse(read('../../.claude-plugin/marketplace.json'));
  const listing = marketplace.plugins.find(item => item.name === plugin.name);
  assert.equal(plugin.version, listing.version);
  assert.equal(plugin.description, listing.description);
  const skill = read(root + 'skills/capability-grounding/SKILL.md').replace(/\s+/g, ' ');
  for (const mode of ['Quick answer', 'Solution fit', 'RFP/RFI', 'Verification audit', 'Gap analysis']) {
    assert.ok(skill.includes('| ' + mode + ' |'), mode);
  }
  // These phrases deliberately pin the evidence and privacy rules in the shipped prompt.
  for (const rule of ['snapshot.publicationRevision', 'projection URL, `source.kitCommit` and `stampId`', '--version X.Y.Z', 'Never drop or group formal rows', 'exclude them from technical coverage',
    'write access from read access', 'Never turn a scoped scenario into whole-workflow proof',
    'unresolved failures', 'Never send user-supplied strings as URLs', '/verification/value-streams/index.json']) {
    assert.ok(skill.includes(rule), rule);
  }
});

test('missing historical JSON fails deployment even when all release card links work', async () => {
  const versions = ['1.5.0', '1.4.4'].map(version => ({
    json: {path: '/' + version + '/snapshot.json', sha256: digest('json')},
    zip: {path: '/' + version + '/kit.zip', sha256: digest('zip')},
  }));
  let missing = true;
  const verify = async path => {
    if (path === '/verification/value-streams/index.json') return Buffer.from(JSON.stringify({versions}));
    if (missing && path === versions[1].json.path) throw new Error('missing historical JSON');
    return Buffer.from(path.endsWith('.zip') ? 'zip' : 'json');
  };
  const cards = versions.map(row => row.zip.path);
  await assert.rejects(verifyGroundingDownloads(cards, verify), /missing historical JSON/);
  missing = false;
  await verifyGroundingDownloads(cards, verify);
  versions[1].zip.sha256 = digest('stale');
  await assert.rejects(verifyGroundingDownloads(cards, verify), /Invalid digest/);
});

test('deployment verifies earlier replay revisions as well as the latest', async () => {
  const snapshots = [1, 2].map(n => ({bundle: '/release-stamps/r' + n + '/bundle.json', sha256: digest('bundle')}));
  const verify = async path => {
    if (path === '/release-stamps/index.json') return Buffer.from(JSON.stringify({snapshots}));
    if (path === snapshots[0].bundle) return Buffer.from('stale');
    return Buffer.from('bundle');
  };
  await assert.rejects(verifyReplayDownloads(verify), /Invalid digest for .*r1/);
});
