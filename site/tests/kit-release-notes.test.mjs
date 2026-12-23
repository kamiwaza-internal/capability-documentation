import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import test from 'node:test';
import {publishedNotes, refresh} from '../scripts/sync-release-notes.mjs';
import {compareCoverage, releaseFiles} from '../scripts/kit-release-notes.mjs';
import {agentKit} from '../scripts/agent-kit.mjs';
import {zipMembers} from '../scripts/check-release-corpus.mjs';
import {readVerificationSnapshots, verificationKit} from '../scripts/stage-verification-snapshots.mjs';

const sha = value => createHash('sha256').update(value).digest('hex');
const pin = {version: '1.5.1', commit: 'b'.repeat(40), tree: 'a'.repeat(40), publishedAt: '2026-12-22T00:00:00Z'};
const page = `<link rel="canonical" href="https://docs.kamiwaza.ai/1.5.1/release-notes">
  <article><div class="theme-doc-markdown"><p>Changes in 1.5.0 from 1.4.4.</p>
  <h2>Kamiwaza 1.5.0</h2><p>Earlier</p><h2>Patch releases</h2>
  <h3>1.5.1</h3><p><strong>Action required</strong></p><ul><li>Refresh workloads.</li></ul>
  <h3>1.5.2</h3><p>Later</p></div></article>`;

test('release intake isolates a single patch and never borrows the minor release baseline', () => {
  const row = publishedNotes(page, pin);
  assert.equal(row.baseline, null);
  assert.equal(row.source.pageSha256, sha(page));
  assert.deepEqual(row.sections, [{heading: 'Action required', category: 'upgrade', items: ['Refresh workloads.']}]);
  assert.throws(() => publishedNotes(page.replace('1.5.1/release', '1.5.0/release'), pin));
  assert.throws(() => publishedNotes(page.replace('>1.5.1<', '>1.5.0<'), pin));
  assert.throws(() => publishedNotes(page, {...pin, commit: 'main'}));
});

test('late publication, unchanged pin and replacement are detected by the public docs index', async () => {
  const pending = await refresh(['1.5.1'], {}, async () => JSON.stringify({docs: [{...pin, version: '1.5.0'}]}));
  assert.deepEqual(pending, {});
  const request = async path => path === '/versions.json' ? JSON.stringify({docs: [pin]}) : page;
  const first = await refresh(['1.5.1'], pending, request);
  assert.equal(first['1.5.1'].source.commit, pin.commit);
  assert.deepEqual(await refresh(['1.5.1'], first, async path => {
    assert.equal(path, '/versions.json');
    return request(path);
  }), first);
  const next = await refresh(['1.5.1'], first, async path => path === '/versions.json' ?
    JSON.stringify({docs: [{...pin, commit: 'c'.repeat(40)}]}) : page.replace('Refresh', 'Restart'));
  assert.equal(next['1.5.1'].sections[0].items[0], 'Restart workloads.');
  await assert.rejects(refresh(['1.5.1'], first, async () => JSON.stringify({docs: [pin, pin]})));
});

test('offline comparison pins 1.4.4 for 1.5.0 and leaves verification bytes unchanged', () => {
  const snapshots = readVerificationSnapshots();
  const current = version => snapshots.find(row => row.release === version).current;
  const target = current('1.5.0');
  const baseline = current('1.4.4');
  const files = zipMembers(verificationKit({...target, baseline}, undefined, [], true));
  const json = name => JSON.parse(files.get(name + '.json'));
  const {releaseNotes} = json('manifest');
  assert.equal(releaseNotes.baseline, '1.4.4');
  assert.equal(sha(files.get('machine-readable/changelog.json')), releaseNotes.changelogSha256);
  assert.equal(sha(files.get('machine-readable/version-delta.json')), releaseNotes.deltaSha256);
  const delta = json('machine-readable/version-delta');
  assert.equal(delta.verification.before.sha256, sha(baseline.raw));
  assert.equal(delta.verification.after.sha256, sha(target.raw));
  assert.equal(files.get('verification.json').toString(), target.raw);
  assert.match(files.get('human-readable/release-notes.md').toString(), /Agent gateway/);
  assert.equal(files.get('human-readable/release-notes.pdf').subarray(0, 5).toString(), '%PDF-');
  assert.ok(delta.product.some(section => section.category === 'upgrade'));
  assert.ok(delta.product.some(section => section.category === 'fixes'));
  assert.throws(() => releaseFiles('1.5.0', {before: current('1.4.5'), after: target}));
});

test('recipe redefinitions do not create false new passes or regressions', () => {
  const row = {id: 'read', title: 'Read', definitionRevision: 1, definitionSha256: 'd'.repeat(64)};
  const record = recipe => ({raw: '{}', entry: {recipes: [recipe], valueStreamVerification: {counts: {}}}});
  const passed = {...row, releaseVerification: {}};
  assert.equal(compareCoverage(record(row), record(passed)).changes[0].change, 'only-passed-in-target');
  assert.equal(compareCoverage(record(passed), record(row)).changes[0].change, 'only-passed-in-baseline');
  for (const changed of [{definitionRevision: 2}, {definitionSha256: '0'.repeat(64)}]) {
    assert.equal(compareCoverage(record(row), record({...passed, ...changed})).changes[0].change, 'different-definition');
  }
});

test('both kit types mark missing notes explicitly and never substitute the nearest release', () => {
  for (const kind of ['recipe-snapshot', 'release-work']) {
    const files = zipMembers(agentKit([{name: 'README.md', data: '# Kit'}], {kind, version: '99.9.9'}));
    assert.equal(JSON.parse(files.get('manifest.json')).releaseNotes.status, 'unavailable');
    assert.match(files.get('README.md').toString(), /unavailable/);
    assert.ok(!files.has('machine-readable/changelog.json'));
    assert.ok(!files.has('human-readable/release-notes.pdf'));
  }
});
