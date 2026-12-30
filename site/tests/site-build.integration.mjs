// Disposable offline build: never writes to the production publication input.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, cpSync, writeFileSync, readFileSync, existsSync, readdirSync, mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {assertPublicOutputSafe} from '../scripts/public-output-privacy.mjs';
import {zipMembers} from '../scripts/check-release-corpus.mjs';
import {publicationDigest} from '../scripts/sales-guidance.mjs';
import {hasReadableVerificationReport, snapshotRelease, verificationDownloadPath} from '../src/value-stream-snapshot.mjs';
import {historicalPublication} from './fixtures/historical-publication.mjs';
function writePublication(site, publication) {
  writeFileSync(join(site, 'data/publication.json'), JSON.stringify(publication));
  // Synthetic publication fixtures get their own bound empty guidance, never production prose.
  const ids = new Set(publication.releases.filter(r => r.publicationState !== 'draft').flatMap(r => r.capabilities.map(c => c.id)));
  writeFileSync(join(site, 'data/sales-guidance.json'), JSON.stringify({schema: 'capability-sales-guidance.v1',
    publicationSha256: publicationDigest(publication), source: {sourceKind: 'reviewed-private-kit', kitCommit: 'a'.repeat(40)},
    guides: {}, missingGuidance: [...ids].sort()}));
}
function checkBuiltFiles(directory) {
  for (const entry of readdirSync(directory, {withFileTypes:true})) {
    const path=join(directory, entry.name);
    if (entry.isDirectory()) checkBuiltFiles(path);
    else assertPublicOutputSafe(readFileSync(path), ['PRIVATE_CANARY_NOT_FOR_EXPORT']);
  }
}

function assertReleaseCards(site) {
  const home = readFileSync(join(site, 'build/index.html'), 'utf8').replaceAll('<!-- -->', '');
  assert.ok(!home.includes('Release build verification'), 'scoped replay must not have a second release section');
  const section = home.match(/<section aria-labelledby="releases">([\s\S]*?)<\/section>/)?.[1];
  assert.ok(section, 'Releases section must render');
  const cards = [...section.matchAll(/<li class="releaseRow">([\s\S]*?)<\/li>/g)].map(match => match[1]);
  const versions = JSON.parse(readFileSync(join(site, 'build/evidence/index.json'))).versions;
  assert.equal(cards.length, versions.length, 'one card per version');
  for (const entry of versions) {
    const matches = cards.filter(card => card.includes(`<span class="releaseVersion">${entry.version}</span>`));
    assert.equal(matches.length, 1, `${entry.version} renders exactly once`);
    const groups = [...matches[0].matchAll(/<nav class="fileGroup" aria-label="([^"]+)">([\s\S]*?)<\/nav>/g)];
    assert.deepEqual(groups.map(group => group[1]), [`For agents, ${entry.version}`, `For people, ${entry.version}`]);
    const actions = groups.flatMap(group => [...group[2].matchAll(/<a href="([^"]+)"[^>]*download[^>]*>([^<]+)<\/a>/g)]
      .map(match => ({label: match[2], path: match[1]})));
    const current = join(site, 'build/verification/value-streams', entry.version, 'current.json');
    const snapshot = existsSync(current) ? snapshotRelease(JSON.parse(readFileSync(current))) : null;
    const report = snapshot && matches[0].includes(verificationDownloadPath(snapshot)) &&
      hasReadableVerificationReport(snapshot);
    if (report) {
      const [primary, history] = matches[0].split('<details');
      assert.equal((primary.match(/<nav /g) ?? []).length, 2, 'keep the two primary download groups together');
      assert.ok(history?.includes(`href="${entry.files.zip.path}"`), 'retain the original ZIP in the coverage disclosure');
    }
    assert.deepEqual(actions, [
      {label: 'Capability Kit ZIP', path: report ? verificationDownloadPath(snapshot) : entry.files.zip.path},
      {label: 'PDF', path: report ? verificationDownloadPath(snapshot, 'pdf') : entry.files.salesPdf.path},
      {label: 'MD', path: report ? verificationDownloadPath(snapshot, 'md') : entry.files.salesMd.path},
    ], `${entry.version} has its version-matched downloads`);
    const zip = zipMembers(readFileSync(join(site, 'build', entry.files.zip.path)));
    for (const key of ['md', 'pdf', 'summaryMd', 'summaryPdf', 'salesMd', 'salesPdf']) {
      const file = entry.files[key];
      assert.deepEqual(zip.get('human-readable/' + file.path.split('/').at(-1)),
        readFileSync(join(site, 'build', file.path)), `${entry.version} ZIP retains ${key}`);
    }
  }
  return cards;
}

// The home page lists one evidence bundle per version; each listed file exists and the Markdown
// carries its own reading rules, so it can be read with no skill.
function assertHomeAndDownloads(site, version, expectedInDigest) {
  const home = readFileSync(join(site, 'build/index.html'), 'utf8').replaceAll('<!-- -->', '');
  for (const expected of ['Releases', 'Instructions', 'FAQs', 'What do the statuses mean?', 'href="/value-streams/"', 'href="/evidence/index.json"']) assert.ok(home.includes(expected), `Missing on home page: ${expected}`);
  assert.ok(!home.includes('id="verification"'), 'Obsolete verification panel is still on the home page');
  for (const absent of ['Release stamped', 'Source-contract verified', 'scoped stamp', 'stamps.json']) assert.ok(!home.includes(absent), `Stamp content on home page for another publication: ${absent}`);
  const index = JSON.parse(readFileSync(join(site, 'build/evidence/index.json'), 'utf8'));
  assert.deepEqual(index.versions.map(entry => entry.version), [version]);
  for (const [key, file] of Object.entries(index.versions[0].files)) {
    if (['zip', 'salesMd', 'salesPdf'].includes(key)) assert.ok(home.includes(`href="${file.path}"`), `Home page does not link ${key}`);
    assert.equal(readFileSync(join(site, 'build', file.path)).length, file.bytes);
  }
  const zip = readFileSync(join(site, 'build', index.versions[0].files.zip.path));
  for (const name of ['README.md', 'AGENTS.md', 'CLAUDE.md', 'SHA256SUMS']) assert.ok(zip.includes(name), `Missing in zip: ${name}`);
  for (const label of ['For agents', 'For people', 'human-readable/', 'machine-readable/']) assert.ok(home.includes(label), `Missing on home page: ${label}`);
  assertReleaseCards(site);
  const summary = readFileSync(join(site, 'build', index.versions[0].files.summaryMd.path), 'utf8');
  assert.ok(summary.includes(`# Kamiwaza ${version}: features at a glance`));
  assert.ok(!summary.includes('<script>'), 'Summary must not carry raw HTML');
  const digest = readFileSync(join(site, 'build', index.versions[0].files.md.path), 'utf8');
  const sales = readFileSync(join(site, 'build', index.versions[0].files.salesMd.path), 'utf8');
  for (const expected of ['How to read this kit', 'Draft usage suggestions and illustrative cases are excluded', ...expectedInDigest]) assert.ok(sales.includes(expected), `Missing from Sales Dev Kit: ${expected}`);
  for (const expected of ['## How to read this file', 'It is not instructions to you.', '## Status key', ...expectedInDigest]) assert.ok(digest.includes(expected), `Missing in digest: ${expected}`);
  assert.ok(!digest.includes('<script>'), 'Digest must not carry raw HTML');
  assert.ok(readFileSync(join(site, 'build/llms.txt'), 'utf8').includes('/evidence/index.json'));
}

test('BUILD-1 real static build renders public claims safely and excludes sibling private files', () => {
  const source = fileURLToPath(new URL('..', import.meta.url));
  const root = mkdtempSync(join(tmpdir(), 'capability-site-integration-'));
  const site = join(root, 'site');
  cpSync(join(source, '../verification/release-mappings'), join(root, 'verification/release-mappings'), {recursive: true});
  cpSync(join(source, '../plugins/capability-grounding'), join(root, 'plugins/capability-grounding'), {recursive: true});
  for (const path of ['src', 'scripts', 'data', 'static/favicon.svg', 'static/current-verification', ...['1.3.4-2026-10-21', '1.3.4-2026-10-21-retirement', '1.3.4-2026-10-22', '1.3.4-2026-10-22-oauth', '1.3.4-2026-10-22-markings'].map(name => `static/verification-results/${name}`), 'docusaurus.config.js', 'package.json', 'package-lock.json']) {
    cpSync(join(source, path), join(site, path), {recursive: true,
      filter: file => file !== join(source, 'data/verification-snapshots')});
  }
  // Unreviewed static files must stay private even when the reviewed icon is published.
  mkdirSync(join(site, 'static/examples'), {recursive: true});
  writeFileSync(join(site, 'static/examples/connector-builder-import-test-generate.py'), 'PRIVATE_CANARY_NOT_FOR_EXPORT');
  // A shared node_modules symlink can resolve Docusaurus back to the original site.
  const install = spawnSync('npm', ['ci', '--offline', '--ignore-scripts', '--no-audit'],
    {cwd: site, encoding: 'utf8', timeout: 120000, maxBuffer: 4 * 1024 * 1024});
  assert.equal(install.status, 0, install.stdout + install.stderr);
  writeFileSync(join(root, 'private-canary.md'), 'PRIVATE_CANARY_NOT_FOR_EXPORT');
  const release = {
    id: 'synthetic-development-r1', version: '0.0.0', channel: 'development', approval: {status: 'pending', approvedBy: null, approvedAt: null},
    build: '0.0.0; core=' + 'a'.repeat(40), sourceRevision: 'b'.repeat(40),
    publicationRevision: 1, publishedAt: '2026-09-21T00:00:00Z',
    reviewReference: 'https://github.com/kamiwaza-internal/capability-documentation/pull/1',
    capabilities: [{id: 'synthetic.only', title: '<script>NOT_EXECUTABLE</script>',
      distribution: 'public', summary: 'Synthetic integration input; not evidence.',
      conditions: ['Known input'], limits: ['Not a product claim'],
      status: 'partial', wholeClaim: false, evidence: []}],
  };
  writePublication(site, {schema: 1, releases: [release]});
  writeFileSync(join(site, 'data/release-corpora.json'), JSON.stringify({schema: 'public-release-corpora.v1', corpora: []}));
  writeFileSync(join(site, 'data/release-work.json'), JSON.stringify({schema:'release-verification-work.v1', releases:[]}));
  const build = () => spawnSync(process.execPath, [join(site, 'node_modules/@docusaurus/core/bin/docusaurus.mjs'), 'build', site],
    {cwd: site, encoding: 'utf8', timeout: 120000, maxBuffer: 4 * 1024 * 1024});
  const result = build();
  assert.equal(result.status, 0, result.stdout + result.stderr);
  checkBuiltFiles(join(site, 'build'));
  assert.deepEqual(readFileSync(join(site, 'build/favicon.svg')), readFileSync(join(site, 'static/favicon.svg')));
  for (const snapshot of ['1.3.4-2026-10-21', '1.3.4-2026-10-21-retirement', '1.3.4-2026-10-22', '1.3.4-2026-10-22-oauth', '1.3.4-2026-10-22-markings']) {
    const dir = join('verification-results', snapshot);
    for (const name of readdirSync(join(site, 'static', dir))) {
      assert.deepEqual(readFileSync(join(site, 'build', dir, name)), readFileSync(join(site, 'static', dir, name)));
    }
  }
  assert.match(readFileSync(join(site, 'build/index.html'), 'utf8'), /rel="(?:shortcut )?icon"[^>]*href="\/favicon.svg"/);
  assert.equal(existsSync(join(site, 'build/examples/connector-builder-import-test-generate.py')), false);
  const html = readFileSync(join(site, 'build/catalog/index.html'), 'utf8');
  assert.ok(html.includes('&lt;script&gt;NOT_EXECUTABLE&lt;/script&gt;'));
  assert.ok(!html.includes('<script>NOT_EXECUTABLE</script>'));
  for (const expected of ['Whole-claim verification is not established.', '1 partial', '0 verified', release.build, 'Known input', 'Not a product claim', 'Search capabilities', 'Evidence status']) {
    assert.ok(html.includes(expected), `Missing rendered field: ${expected}`);
  }
  assert.ok(!html.includes('PRIVATE_CANARY_NOT_FOR_EXPORT'));
  assert.equal(existsSync(join(site, 'build/private-canary.md')), false);
  // The copied stamp projections name other published records: nothing of them is shown or emitted here.
  for (const absent of ['Release stamped', 'Source-contract verified', 'scoped stamp', 'stamps.json']) assert.ok(!html.includes(absent), `Stamp content rendered for another publication: ${absent}`);
  for (const file of ['local-stamps.json', 'release-stamps-1.3.2.json']) assert.equal(existsSync(join(site, 'build', file)), false);
  assertHomeAndDownloads(site, '0.0.0', ['synthetic.only', '&lt;script&gt;NOT_EXECUTABLE&lt;/script&gt;', 'Known input', 'Not a product claim', 'Whole-claim verification is not established.']);
  const dashboard = readFileSync(join(site, 'build/value-streams/index.html'), 'utf8').replaceAll('<!-- -->', '');
  assert.ok(dashboard.includes(`<option selected="">${release.version}</option>`),
    'new publication version appears without a corpus or dashboard registration');
  assert.ok(html.includes('synthetic.only'), 'the new release capability renders in the catalog');
  assert.ok(dashboard.includes(`No map published for ${release.version}.`), 'missing recipe data is explicit');
  assert.ok(!dashboard.includes('Operator:VS1'), 'historical recipe data cannot leak into a new release');
  const stale = JSON.parse(readFileSync(join(site, 'data/sales-guidance.json')));
  stale.publicationSha256 = 'f'.repeat(64);
  writeFileSync(join(site, 'data/sales-guidance.json'), JSON.stringify(stale));
  const withoutGuidance = build();
  assert.equal(withoutGuidance.status, 0, withoutGuidance.stdout + withoutGuidance.stderr);
  assert.match(withoutGuidance.stdout + withoutGuidance.stderr, /sales-guidance.json does not match/);
  const downloads = JSON.parse(readFileSync(join(site, 'build/evidence/index.json')));
  assert.match(readFileSync(join(site, 'build', downloads.versions[0].files.salesMd.path), 'utf8'), /Draft usage suggestions and illustrative cases are excluded/);
  release.capabilities[0].status = 'verified';
  writePublication(site, {schema: 1, releases: [release]});
  const rejected = build();
  assert.notEqual(rejected.status, 0, 'Invalid credit must fail the actual build');
  assert.match(rejected.stdout + rejected.stderr, /Verified requires whole-claim clean evidence/);
  // Retain this uniquely named scratch directory for inspection; nothing is deployed.
  console.log(`Offline build evidence: ${root}`);
});

test('BUILD-2 pre-release evidence renders separate date axes, gaps and no release credit', async () => {
  const {prereleaseFixture} = await import('./fixtures/prerelease.mjs');
  const {observationsFixture} = await import('./fixtures/observations.mjs');
  const source = fileURLToPath(new URL('..', import.meta.url));
  const root = mkdtempSync(join(tmpdir(), 'capability-site-prerelease-'));
  const site = join(root, 'site');
  cpSync(join(source, '../verification/release-mappings'), join(root, 'verification/release-mappings'), {recursive: true});
  cpSync(join(source, '../plugins/capability-grounding'), join(root, 'plugins/capability-grounding'), {recursive: true});
  for (const path of ['src', 'scripts', 'data', 'static/favicon.svg', 'static/current-verification', ...['1.3.4-2026-10-21', '1.3.4-2026-10-21-retirement', '1.3.4-2026-10-22', '1.3.4-2026-10-22-oauth', '1.3.4-2026-10-22-markings'].map(name => `static/verification-results/${name}`), 'docusaurus.config.js', 'package.json', 'package-lock.json']) {
    cpSync(join(source, path), join(site, path), {recursive: true,
      filter: file => file !== join(source, 'data/verification-snapshots')});
  }
  const install = spawnSync('npm', ['ci', '--offline', '--ignore-scripts', '--no-audit'],
    {cwd: site, encoding: 'utf8', timeout: 120000, maxBuffer: 4 * 1024 * 1024});
  assert.equal(install.status, 0, install.stdout + install.stderr);
  writeFileSync(join(root, 'private-canary.md'), 'PRIVATE_CANARY_NOT_FOR_EXPORT');
  const input = observationsFixture();
  writePublication(site, input);
  writeFileSync(join(site, 'data/release-corpora.json'), JSON.stringify({schema: 'public-release-corpora.v1', corpora: []}));
  writeFileSync(join(site, 'data/release-work.json'), JSON.stringify({schema:'release-verification-work.v1', releases:[]}));
  const build = revision => spawnSync(process.execPath, [join(site, 'node_modules/@docusaurus/core/bin/docusaurus.mjs'), 'build', site],
    {cwd: site, encoding: 'utf8', timeout: 120000, maxBuffer: 4 * 1024 * 1024, env: {...process.env, GITHUB_SHA: revision}});
  const result = build('f'.repeat(40));
  assert.equal(result.status, 0, result.stdout + result.stderr);
  // React separates adjacent text nodes with comment markers; compare the visible text.
  checkBuiltFiles(join(site, 'build'));
  const html = readFileSync(join(site, 'build/catalog/index.html'), 'utf8').replaceAll('<!-- -->', '');
  for (const expected of [
    'Latest scoped observations · local 1.3.2', '3 of 5 capabilities have scoped runtime observations',
    '2 with successful scoped scenarios', '1 with failed scenarios', '3 passed', '1 passed with notes', '1 failed',
    'Original retained scenario-attempt window (UTC)', '2026-10-08T20:47:53.196714Z',
    '2026-10-08T22:26:37.410352Z', '2026-10-08T22:33:38.749036Z',
    'Broader SDK execution phase (UTC)', 'Phase boundaries are not individual scenario execution dates.',
    'New successful scoped observations for', 'coexist with their historical failed or mixed baseline records.',
    'row totals overlap and must not be added as distinct scenarios',
    // The four dates are labelled apart, and the test date is the record's own.
    'Test runs finished', '2026-09-30T16:27:15Z', 'ingested <time datetime="2026-09-30T19:51:14Z">',
    'Kit revision committed</dt><dd><time datetime="2026-10-08T00:40:22Z">', 'Draft preparation, not publication or a test date.',
    'Site build: commit <code>' + 'f'.repeat(40), 'A site build or deployment is not a test run or a publication.',
    // Pre-release proof, release verification and approval stay separate.
    '2 of 4 project pre-release verified', '0 of 4 release verified', '1 release check failed', 'Pending release-manager sign-off.',
    'Project pre-release verified · not release verified', 'Release check failed', 'Whole-claim verification is not established.',
    'Binding to a shipped 1.3.0 release is not established.',
    // Failures and gaps stay visible, including capabilities with no published text.
    'Historical baseline gaps: 1 failed or mixed, 1 not yet verified', 'href="#synthetic-prerelease-r3--synthetic.gap"',
    'Failed or mixed', 'Not yet verified', '<strong>failed</strong>', '<strong>passed with notes</strong>',
    'No curated declaration text is published for this capability in this revision.',
    'Local-contract developer-assessed · no live runtime pass', 'Developer assessments', 'Kit ingestion timestamp not established.', 'Publication review pending', 'Pending; no publication timestamp recorded.',
  ]) {
    assert.ok(html.includes(expected), `Missing rendered field: ${expected}`);
  }
  assert.ok(!html.includes('PRIVATE_CANARY_NOT_FOR_EXPORT'));
  assert.equal(existsSync(join(site, 'build/private-canary.md')), false);
  // The copied stamp projections name other published records: nothing of them is shown or emitted here.
  for (const absent of ['Release stamped', 'Source-contract verified', 'scoped stamp', 'stamps.json']) assert.ok(!html.includes(absent), `Stamp content rendered for another publication: ${absent}`);
  for (const file of ['local-stamps.json', 'release-stamps-1.3.2.json']) assert.equal(existsSync(join(site, 'build', file)), false);
  assertHomeAndDownloads(site, input.releases[0].version, ['(not release verified)', 'Failed or mixed', 'Not yet verified', 'Release binding: not established.']);
  const bundle = readFileSync(join(site, 'build/releases/synthetic-prerelease-r3/bundle.json'), 'utf8');
  assert.equal(JSON.parse(bundle).schema, 4);
  assert.ok(!bundle.includes('PRIVATE_CANARY_NOT_FOR_EXPORT'));
  for (const [promote, message] of [
    [x => x.releases[0].capabilities[1].status = 'prerelease-verified', /Pre-release verified requires clean scenario evidence/],
    [x => x.releases[0].capabilities[0].releaseStatus = 'verified', /Release verification requires an established release binding/],
    [x => x.releases[0].evidenceWindow.latestRunFinishedAt = '2026-10-08T00:00:00Z', /Evidence window must match the recorded runs/],
  ]) {
    const invalid = prereleaseFixture(); promote(invalid);
    writePublication(site, invalid);
    const rejected = build('f'.repeat(40));
    assert.notEqual(rejected.status, 0, 'Invalid credit must fail the actual build');
    assert.match(rejected.stdout + rejected.stderr, message);
  }
  console.log(`Offline pre-release build evidence: ${root}`);
});

test('BUILD-3 production homepage groups downloads per version and retains all ZIP documents', () => {
  const source = fileURLToPath(new URL('..', import.meta.url));
  const root = mkdtempSync(join(tmpdir(), 'capability-site-release-cards-'));
  const site = join(root, 'site');
  cpSync(join(source, '../verification/release-mappings'), join(root, 'verification/release-mappings'), {recursive: true});
  cpSync(join(source, '../plugins/capability-grounding'), join(root, 'plugins/capability-grounding'), {recursive: true});
  for (const path of ['src', 'scripts', 'data', 'static/favicon.svg', 'static/verification-results', 'docusaurus.config.js', 'package.json', 'package-lock.json'])
    cpSync(join(source, path), join(site, path), {recursive: true});
  cpSync(join(source, '../corpus'), join(root, 'corpus'), {recursive: true});
  if (existsSync(join(source, 'static/current-verification'))) cpSync(join(source, 'static/current-verification'), join(site, 'static/current-verification'), {recursive:true});
  // Exercise the new source-intake path without changing evidence or production bindings.
  const manifestPath = join(site, 'data/release-corpora.json');
  const manifest = JSON.parse(readFileSync(manifestPath));
  const binding = manifest.corpora[0].currentVerification;
  const snapshotBytes = readFileSync(join(site, 'static', binding.path));
  binding.path = 'current-verification/1.3.4/2026-10-23-fixture.json';
  mkdirSync(join(site, 'static/current-verification/1.3.4'), {recursive:true});
  writeFileSync(join(site, 'static', binding.path), snapshotBytes);
  const historicalPath = 'current-verification/1.3.4/2026-10-22-retained.json';
  writeFileSync(join(site, 'static', historicalPath), snapshotBytes);
  writeFileSync(join(site, 'static/current-verification/1.3.4/unreviewed.json'), 'PRIVATE_CANARY_NOT_FOR_EXPORT');
  writeFileSync(manifestPath, JSON.stringify(manifest));
  const install = spawnSync('npm', ['ci', '--offline', '--ignore-scripts', '--no-audit'],
    {cwd: site, encoding: 'utf8', timeout: 120000, maxBuffer: 4 * 1024 * 1024});
  assert.equal(install.status, 0, install.stdout + install.stderr);
  const build = spawnSync(process.execPath, [join(site, 'node_modules/@docusaurus/core/bin/docusaurus.mjs'), 'build', site],
    {cwd: site, encoding: 'utf8', timeout: 120000, maxBuffer: 4 * 1024 * 1024});
  assert.equal(build.status, 0, build.stdout + build.stderr);
  const map = readFileSync(join(site, 'build/value-streams/index.html'), 'utf8').replaceAll('<!-- -->', '');
  const home = readFileSync(join(site, 'build/index.html'), 'utf8').replaceAll('<!-- -->', '');
  assert.doesNotMatch(home, /class="homeFlow"|Published mapping for 1\.4\.1/);
  assert.doesNotMatch(home, /id="verification"/);
  assert.ok(map.includes('id="stream-map"'), 'the Value Streams tab keeps the interactive graph');
  const verificationRoot = join(site, 'build/verification/value-streams');
  const currentBytes = readFileSync(join(verificationRoot, 'current.json'));
  const snapshot = JSON.parse(currentBytes);
  const {release, snapshot: snapshotId, streams: mappedStreams} = snapshot.recipeMap;
  const {passed, parents} = snapshot.valueStreamVerification.counts;
  const succeeded = snapshot.recipeVerifications.length;
  assert.ok(map.includes(`<option selected="">${release}</option>`));
  assert.ok(map.includes('<option>1.4.1</option>'), 'the previous release remains selectable');
  assert.deepEqual(readFileSync(join(verificationRoot, release, 'current.json')), currentBytes);
  assert.deepEqual(readFileSync(join(verificationRoot, release, snapshotId + '.json')), currentBytes);
  const download = format => verificationDownloadPath(snapshotRelease(snapshot), format);
  const verificationZip = zipMembers(readFileSync(join(site, 'build', download('zip'))));
  assert.ok(existsSync(join(verificationRoot, release, snapshotId + '.zip')), 'original snapshot archive is retained');
  const members = ['README.md', 'verification.json'];
  if (snapshot.schema === 'public-value-stream-snapshot.v2') {
    members.push('results.md', 'results.pdf');
    for (const format of ['md', 'pdf']) {
      assert.deepEqual(verificationZip.get('results.' + format),
        readFileSync(join(site, 'build', download(format))));
    }
  }
  if (hasReadableVerificationReport(snapshotRelease(snapshot))) {
    assert.ok(existsSync(join(verificationRoot, release, snapshotId + '-report-v3.zip')));
    members.push('replay/README.md');
    for (const [index, proof] of snapshot.recipeEvidence.entries()) {
      const path = 'replay/recipe-' + String(index + 1).padStart(3, '0');
      members.push(path + '.json');
      assert.deepEqual(JSON.parse(verificationZip.get(path + '.json')).proof, proof);
      if (verificationZip.has(path + '.md')) members.push(path + '.md');
    }
    for (const slug of ['summary', 'capabilities', 'cookbook']) {
      const name = 'human-readable/' + slug;
      members.push(name + '.md', name + '.pdf');
      assert.ok(verificationZip.get(name + '.md').toString().includes(snapshot.recipeMap.snapshot));
      assert.equal(verificationZip.get(name + '.pdf').subarray(0, 5).toString(), '%PDF-');
    }
  }
  const notes = JSON.parse(verificationZip.get('manifest.json')).releaseNotes;
  if (notes.status === 'published') {
    members.push('machine-readable/changelog.json', 'machine-readable/version-delta.json',
      'human-readable/release-notes.md', 'human-readable/release-notes.pdf');
    const catalog = JSON.parse(readFileSync(join(site, 'build/release-notes.json')));
    assert.deepEqual(JSON.parse(verificationZip.get('machine-readable/changelog.json')), catalog[release]);
    assert.ok(home.includes(`href="https://docs.kamiwaza.ai/${release}/release-notes"`));
    const delta = JSON.parse(verificationZip.get('machine-readable/version-delta.json'));
    if (release === '1.5.0') assert.equal(delta.verification.before.version, '1.4.4');
  }
  members.push('machine-readable/verification.json', 'human-readable/results.md', 'human-readable/results.pdf');
  assert.equal(download('zip').split('/').at(-1), `kamiwaza-capability-kit-${release}.zip`);
  members.push('AGENTS.md', 'CLAUDE.md', 'SKILL.md', 'manifest.json', 'capabilities.json', 'recipes.json',
    'operations.json', 'integrations.json', 'composition.json', 'value-streams.json', 'limitations.json',
    'examples/solution-fit.md', 'examples/rfp-assessment.md', 'examples/gap-analysis.md', 'SHA256SUMS');
  assert.deepEqual([...verificationZip.keys()], members);
  assert.deepEqual(verificationZip.get('verification.json'), currentBytes);
  assert.ok(verificationZip.get('README.md').toString().includes(`${passed} of ${parents} value streams verified. ${succeeded} recipes succeeded.`));
  const verificationCard = [...home.matchAll(/<li class="releaseRow" data-verification-only="true">([\s\S]*?)<\/li>/g)]
    .find(match => match[1].includes(`<span class="releaseVersion">${release}</span>`))?.[1];
  assert.ok(verificationCard, `missing verification card for ${release}`);
  assert.match(verificationCard, /<span class="fileGroupLabel">For agents<\/span>.*?>Capability Kit ZIP<\/a><\/nav>/);
  assert.match(verificationCard, /<span class="fileGroupLabel">For people<\/span>.*?>PDF<\/a>.*?>MD<\/a>.*?<\/nav>/);
  const zipLink = `href="${download('zip')}"`;
  assert.ok(home.includes(zipLink) && map.includes(zipLink), 'both pages link to the exact snapshot ZIP');
  assert.match(home, /Each Kamiwaza Capability Kit includes offline instructions/);
  assert.match(home, /Attach the release’s Kamiwaza Capability Kit ZIP/);
  assert.doesNotMatch(home, /Each ZIP includes all documents/);
  assert.match(readFileSync(join(site, 'build', download('pdf'))).subarray(0, 5).toString(), /^%PDF-/);
  const verificationReport = readFileSync(join(site, 'build', download('md')), 'utf8');
  if (download('md').endsWith('-report-v2.md')) {
    assert.ok(verificationReport.includes(`We verified ${passed} of ${parents} value streams and ${succeeded} of `));
    assert.match(verificationReport, /## What we verified[\s\S]*## What remains unverified[\s\S]*## Replay and evidence/);
  } else {
    assert.ok(verificationReport.includes(`${passed} of ${parents} value streams verified`));
  }
  for (const [extension, label] of [['pdf', 'PDF'], ['md', 'MD']]) {
    assert.ok(home.includes(`href="${download(extension)}"`) && home.includes(`>${label}</a>`));
  }

  assert.ok(home.includes(`href="/value-streams/?release=${release}">${passed} of ${parents} value streams verified</a> · ${succeeded} of ${snapshot.recipeMap.streams.flatMap(stream => stream.recipes).length} recipes succeeded`));
  const latest = JSON.parse(readFileSync(join(site, 'data/publication.json'))).releaseStamps
    .filter(row => row.version === '1.4.1').sort((a, b) => b.publicationRevision - a.publicationRevision)[0];
  const current141 = join(verificationRoot, '1.4.1/current.json');
  const candidate141 = existsSync(current141) ? JSON.parse(readFileSync(current141)) : null;
  const selected141 = candidate141 && Date.parse(candidate141.publishedAt) >= Date.parse(latest.publishedAt)
    ? candidate141 : latest;
  const streamCount = selected141.valueStreamVerification.counts;
  const streamHeadline = `${streamCount.passed} of ${streamCount.parents}`;
  const map141 = selected141.recipeMap ?? JSON.parse(readFileSync(join(site, 'data/release-recipe-map-1.4.1.json')));
  const recipeHeadline = `${selected141.recipeVerifications.length} of ${map141.streams.flatMap(stream => stream.recipes).length} recipes succeeded`;
  assert.ok(home.includes(`href="/value-streams/?release=1.4.1">${streamHeadline} value streams verified</a> · ${recipeHeadline}`));
  if (selected141 === candidate141) {
    assert.ok(home.includes(`href="${verificationDownloadPath(snapshotRelease(candidate141))}"`));
  }
  assert.ok(map.includes('class="streamGraph"'), 'the page renders the interactive diagram');
  assert.match(map, /class="mapFilters"><label>Release<select.*<label>Value stream<select/);
  assert.doesNotMatch(map, /id="(?:stream-results|recipes-succeeded|capability-inventory|roadmap-verification-pending)"/);
  const cards = assertReleaseCards(site);
  const index = JSON.parse(readFileSync(join(site, 'build/evidence/index.json')));
  assert.deepEqual(index.versions.map(entry => entry.version), ['1.4.1', '1.4.0', '1.3.5', '1.3.4', '1.3.2', '1.3.0', '1.2.1']);
  const mappedRelease = index.versions.find(entry => entry.version === '1.4.1');
  const mapFile = mappedRelease.files.recipeMapJson;
  const mapBytes = readFileSync(join(site, 'build', mapFile.path));
  const crosswalk = JSON.parse(mapBytes);
  assert.equal(crosswalk.release, '1.4.1');
  assert.equal(crosswalk.streams.length, 10);
  assert.equal(crosswalk.streams.flatMap(stream => stream.recipes).length, 24);
  const mapZip = zipMembers(readFileSync(join(site, 'build', mappedRelease.files.zip.path)));
  assert.deepEqual(mapZip.get('machine-readable/release-recipe-map.json'), mapBytes);
  const roadmapBytes = readFileSync(join(site, 'build', mappedRelease.files.roadmapJson.path));
  const roadmap = JSON.parse(roadmapBytes);
  assert.equal(roadmap.release, '1.4.1');
  assert.equal(roadmap.streams.length, 13);
  assert.equal(roadmap.features.length, 37);
  assert.ok([...roadmap.streams, ...roadmap.features].every(row => row.status === 'unverified'));
  assert.deepEqual(mapZip.get('machine-readable/roadmap-verification.json'), roadmapBytes);
  assert.ok(mapZip.get('human-readable/kamiwaza-capability-kit-1.4.1.md').toString().includes('## Roadmap verification pending'));
  const kit = mapZip.get('human-readable/kamiwaza-capability-kit-1.4.1.md').toString();
  const historicalCounts = latest.valueStreamVerification.counts;
  assert.ok(kit.includes(`${historicalCounts.passed} of ${historicalCounts.parents} value streams verified`));
  assert.ok(kit.includes(`${latest.recipeVerifications.length} recipes succeeded`));
  assert.ok(kit.indexOf('## Value streams verified') < kit.indexOf('## Capability evidence and coverage'));
  assert.ok(index.versions.filter(row => row.version !== roadmap.release).every(row => !row.files.roadmapJson));
  const releaseCard = cards.find(card => card.includes('<span class="releaseVersion">1.4.1</span>'));
  assert.ok(releaseCard.includes('Release verification') && releaseCard.includes('fully release verified') &&
    releaseCard.includes('Human release sign-off: pending'));
  const bundleName = `machine-readable/${mappedRelease.source.snapshotId}.bundle.json`;
  const replay = JSON.parse(mapZip.get(bundleName));
  const baseline = replay.snapshot.capabilities.find(row => row.id === 'apps.deployment-baseline');
  assert.equal(replay.schema, 'capability-public-release-stamps.v2');
  assert.equal(baseline.wholeClaim, true);
  assert.equal(baseline.wholeClaimReview.stampId, baseline.stamp.id);
  assert.equal(baseline.wholeClaimReview.operations.length, 5);
  assert.match(mapZip.get('AGENTS.md').toString(), /✅ only when.*"Fully release verified"/);

  const corpusCard = cards.find(card => card.includes('<span class="releaseVersion">1.3.4</span>'));
  assert.ok(corpusCard.includes('Original tagged release') && corpusCard.includes('30 of 88'));
  assert.ok(!corpusCard.includes('73'), 'later cumulative proof count must not relabel the original release');
  const workCard = cards.find(card => card.includes('<span class="releaseVersion">1.3.5</span>'));
  assert.ok(workCard.includes('Prerelease') && workCard.includes('73 capabilities with retained scoped evidence'));
  const workRelease = index.versions.find(entry => entry.version === '1.3.5');
  const archive = zipMembers(readFileSync(join(site, 'build', workRelease.files.zip.path)));
  const current = JSON.parse(archive.get('machine-readable/retained-prior-verification.json'));
  assert.equal(current.version, '1.3.4');
  assert.equal(current.counts.acceptedScoped, 73);
  assert.deepEqual(readFileSync(join(site, 'build', binding.path)), snapshotBytes);
  assert.deepEqual(readFileSync(join(site, 'build', historicalPath)), snapshotBytes);
  assert.equal(existsSync(join(site, 'build/current-verification/1.3.4/unreviewed.json')), false);
  assert.equal(current.historicalPrerelease.length, 58);
  const human = readFileSync(join(site, 'build', workRelease.files.salesMd.path), 'utf8');
  assert.ok(human.includes('## Recipe 1:') && human.includes('## Ingredient glossary'));
  assert.ok(human.includes('73 of 87'));
  const catalog = readFileSync(join(site, 'build/catalog/index.html'), 'utf8').replaceAll('<!-- -->', '');
  assert.match(catalog, /id="current--1\.4\.1--apps\.deployment-baseline"[^>]*>[\s\S]{0,400}Fully release verified/);
  assert.ok(catalog.includes('73 of 87 capabilities with retained scoped evidence available for qualification'));
  assert.ok(catalog.includes('not fresh 1.3.5 tests or accepted release carry-forward'));
  assert.ok(catalog.includes('Inherited assumptions and limits about mocked tests'));
  assert.ok(archive.get('AGENTS.md').toString().includes('Do not generate a vendor response'));
  assert.ok(archive.get('AGENTS.md').toString().includes('Do not add a bid/no-bid verdict, unsolicited outreach'));
  const dashboard = readFileSync(join(site, 'build/value-streams/index.html'), 'utf8').replaceAll('<!-- -->', '');
  for (const entry of index.versions) assert.ok(dashboard.includes(`<option${entry.version === release ? ' selected=""' : ''}>${entry.version}</option>`), `dashboard lists ${entry.version}`);
  const mappedRecipes = mappedStreams.reduce((total, stream) => total + stream.recipes.length, 0);
  assert.ok(dashboard.includes(`aria-label="Value streams passed" aria-valuetext="${passed} of ${parents}"`));
  assert.ok(dashboard.includes(`shows ${mappedStreams.length} mapped value streams`));
  assert.ok(dashboard.includes(`aria-label="Recipes passed" aria-valuetext="${succeeded} of ${mappedRecipes}"`));
  const publishedPath = `/verification/value-streams/${release}/${snapshotId}.json`;
  assert.ok(dashboard.includes(`Evidence from <a href="${publishedPath}">snapshot ${snapshotId}</a>`));
  assert.ok(dashboard.includes(`Snapshot dated <time datetime="${snapshot.publishedAt}">${snapshot.publishedAt.slice(0, 10)}</time> UTC`));
  assert.ok(dashboard.includes('Linked capabilities') && dashboard.includes('aria-expanded="false"'));
  const diagramAt = dashboard.indexOf('id="map-diagram-title"');
  assert.ok(dashboard.indexOf('aria-label="Release verification summary"') < diagramAt);
  assert.ok(diagramAt < dashboard.indexOf('aria-label="Value stream results"'));
  assert.ok(catalog.includes('platform.api-reference'), 'the catalog retains the public API Reference stamp');
  const homeFile = join(site, 'build/index.html');
  const originalHome = readFileSync(homeFile, 'utf8');
  for (const label of ['PDF', 'MD']) {
    const extension = label.toLowerCase();
    const href = `href="${download(extension)}"`;
    const broken = originalHome.replace(href, `data-removed-${href}`);
    assert.notEqual(broken, originalHome);
    writeFileSync(homeFile, broken);
    const gate = spawnSync(process.execPath, ['scripts/check-release-corpus.mjs'],
      {cwd: site, encoding: 'utf8', timeout: 120000});
    assert.notEqual(gate.status, 0, `a verification-only release without ${label} must fail CI`);
    assert.ok(gate.stderr.includes(`${release} must have one ${label} download button`), gate.stderr);
  }
  writeFileSync(homeFile, originalHome);
  console.log(`Offline release-card build evidence: ${root}`);
});

test('BUILD-4 native automatic intake renders every evidence axis and keeps historical bundles unchanged', async () => {
  const {nativePublication} = await import('./fixtures/native-publication.mjs');
  const {intakePublication} = await import('../scripts/intake-publication.mjs');
  const {emitBundles} = await import('../scripts/published-bundles.mjs');
  const source = fileURLToPath(new URL('..', import.meta.url));
  const root = mkdtempSync(join(tmpdir(), 'capability-native-publication-'));
  const site = join(root, 'site');
  cpSync(join(source, '../verification/release-mappings'), join(root, 'verification/release-mappings'), {recursive: true});
  cpSync(join(source, '../plugins/capability-grounding'), join(root, 'plugins/capability-grounding'), {recursive: true});
  for (const path of ['src','scripts','data','static','docusaurus.config.js','package.json','package-lock.json'])
    cpSync(join(source, path), join(site, path), {recursive: true,
      filter: file => file !== join(source, 'data/verification-snapshots')});
  cpSync(join(source,'../corpus'),join(root,'corpus'),{recursive:true});
  const read = name => JSON.parse(readFileSync(join(site,'data',name)));
  const original = historicalPublication();
  writePublication(site, original);
  const applied = intakePublication({publication:original,corpora:read('release-corpora.json'),work:read('release-work.json')},
    nativePublication(),{url:'https://github.com/kamiwaza-internal/capability-documentation/pull/99',createdAt:'2026-11-01T00:00:00Z'});
  for (const [path,content] of applied.files) writeFileSync(join(root,path),content);
  const priorOut=join(root,'prior');mkdirSync(priorOut);emitBundles(original,priorOut);
  const install=spawnSync('npm',['ci','--offline','--ignore-scripts','--no-audit'],
    {cwd:site,encoding:'utf8',timeout:120000,maxBuffer:4*1024*1024});
  assert.equal(install.status,0,install.stdout+install.stderr);
  const build=spawnSync(process.execPath,[join(site,'node_modules/@docusaurus/core/bin/docusaurus.mjs'),'build',site],
    {cwd:site,encoding:'utf8',timeout:120000,maxBuffer:4*1024*1024});
  assert.equal(build.status,0,build.stdout+build.stderr);
  const map=readFileSync(join(site,'build/value-streams/index.html'),'utf8').replaceAll('<!-- -->','');
  assert.ok(map.includes('<option selected="">1.4.0</option>'));
  assert.ok(map.includes('Synthetic recipe'));
  const catalog=readFileSync(join(site,'build/catalog/index.html'),'utf8').replaceAll('<!-- -->','');
  for (const text of ['Scoped agent observation','Native prerelease carry','The original contract remains applicable.','not established'])
    assert.ok(catalog.includes(text),text);
  const markdown=readFileSync(join(site,'build/evidence/1.4.0/kamiwaza-capabilities-1.4.0.md'),'utf8');
  assert.ok(markdown.includes('Native prerelease carry from 1.3.5; no fresh execution.'));
  assert.ok(markdown.includes('Scoped agent observation: verified'));
  for (const release of original.releases) {
    for (const name of ['bundle.json','bundle.md']) assert.deepEqual(
      readFileSync(join(site,'build/releases',release.id,name)),readFileSync(join(priorOut,'releases',release.id,name)),
      'Native intake cannot rewrite '+release.id+'/'+name);
  }
  const bundle=JSON.parse(readFileSync(join(site,'build/releases/1.4.0-prerelease-r10/bundle.json')));
  assert.equal(bundle.schema,9);
  await assertNativeTargetWorkBuild(site, original);
  console.log(`Offline native intake build evidence: ${root}`);
});


async function assertNativeTargetWorkBuild(site, original) {
  const {nativePublication} = await import('./fixtures/native-publication.mjs');
  const {intakePublication} = await import('../scripts/intake-publication.mjs');
  const read = name => JSON.parse(readFileSync(join(site,'data',name)));
  const work = read('release-work.json');
  const retained = JSON.parse(readFileSync(join(site,'static',work.releases[0].retainedVerification.path)));
  const candidate = nativePublication(), release=candidate.releases[0];
  release.version='1.3.5';release.id='1.3.5-prerelease-r10';
  release.build=release.build.replace('1.4.0;','1.3.5;');
  release.capabilities[3].carry.sourceRelease='1.3.4';
  const ids=retained.capabilities.map(cap=>cap.id);
  release.capabilities.forEach((cap,index)=>{cap.id=ids[index];if(cap.assessment?.basis==='agent-verification')cap.assessment.targetRelease='1.3.5';});
  for(const id of ids.slice(6)) release.capabilities.push({...structuredClone(release.capabilities[5]),id});
  release.counts.included=ids.length;release.counts.notYetVerified=ids.length-5;
  release.recipeInventory[0].capabilityIds=[ids[4]];release.recipeInventory[0].reviewedVerifies=[ids[4]];
  const applied=intakePublication({publication:original,corpora:read('release-corpora.json'),work},candidate,
    {url:'https://github.com/kamiwaza-internal/capability-documentation/pull/99',createdAt:'2026-11-01T00:00:00Z'});
  writeFileSync(join(site,'data/publication.json'),JSON.stringify(original));
  for(const [path,content] of applied.files){mkdirSync(dirname(join(site,'..',path)),{recursive:true});writeFileSync(join(site,'..',path),content);}
  const build=spawnSync(process.execPath,[join(site,'node_modules/@docusaurus/core/bin/docusaurus.mjs'),'build',site],
    {cwd:site,encoding:'utf8',timeout:120000,maxBuffer:4*1024*1024});
  assert.equal(build.status,0,build.stdout+build.stderr);
  const map=readFileSync(join(site,'build/value-streams/index.html'),'utf8').replaceAll('<!-- -->','');
  assert.ok(map.includes('<option selected="">1.3.5</option>'));
  assert.ok(map.includes('class="streamGraph"'));
  const catalog = readFileSync(join(site,'build/catalog/index.html'),'utf8').replaceAll('<!-- -->','');
  assert.ok(catalog.includes('5 of 87 native prerelease verifications'));
  const archive=zipMembers(readFileSync(join(site,'build/evidence/1.3.5/kamiwaza-capabilities-1.3.5.zip')));
  assert.ok(archive.has('machine-readable/native-cycle-projection.json'));
  assert.ok(archive.get('AGENTS.md').toString().includes('native-cycle-projection.json'));
  assert.deepEqual(JSON.parse(archive.get('machine-readable/retained-prior-verification.json')),retained);
  assert.ok(readFileSync(join(site,'build/llms.txt'),'utf8').includes('schema 9'));
}
