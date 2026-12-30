import {hasReadableVerificationReport, latestPublishedSnapshot, verificationDownloadPath} from '../src/value-stream-snapshot.mjs';
import assert from 'node:assert/strict';
import {existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {readVerificationSnapshots} from './stage-verification-snapshots.mjs';
import {inflateRawSync} from 'node:zlib';
import {emitBundles, emitEvidence} from './published-bundles.mjs';
import {validateDescriptions} from './project-descriptions.mjs';
import {loadReleaseCorpora, sha256} from './release-corpora.mjs';
import {loadReleaseWork} from './release-work.mjs';
import {loadVerificationReports} from './verification-reports.mjs';
import {assertPublicOutputSafe} from './public-output-privacy.mjs';
import {validateReleaseStamps} from './release-stamps.mjs';
import {replayOperations} from '../src/evidence.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));

// The site ZIP writer uses local DEFLATE entries. Inspect the emitted bytes, including every
// compressed member, instead of scanning a compressed buffer as UTF-8 text.
export function zipMembers(bytes) {
  const members = new Map();
  for (let at = 0; at + 4 <= bytes.length && bytes.readUInt32LE(at) === 0x04034b50;) {
    assert.equal(bytes.readUInt16LE(at + 8), 8, 'ZIP member must use DEFLATE');
    const packed = bytes.readUInt32LE(at + 18), size = bytes.readUInt32LE(at + 22);
    const nameLength = bytes.readUInt16LE(at + 26), extraLength = bytes.readUInt16LE(at + 28);
    const name = bytes.subarray(at + 30, at + 30 + nameLength).toString('utf8');
    assert.ok(!members.has(name), `duplicate ZIP member ${name}`);
    const start = at + 30 + nameLength + extraLength;
    const raw = inflateRawSync(bytes.subarray(start, start + packed));
    assert.equal(raw.length, size, `ZIP member size ${name}`);
    assertPublicOutputSafe(raw);
    members.set(name, raw);
    at = start + packed;
  }
  return members;
}

function downloadGroups(card, version) {
  const groups = [...card.matchAll(/<nav class="fileGroup" aria-label="([^"]+)">([\s\S]*?)<\/nav>/g)];
  const labels = ['For agents', 'For people'];
  assert.deepEqual(groups.map(group => group[1]), labels.map(label => label + ', ' + version),
    `${version} download group labels`);
  for (const [i, group] of groups.entries()) {
    assert.ok(group[2].includes(`<span class="fileGroupLabel">${labels[i]}</span>`),
      `${version} missing visible ${labels[i]} label`);
  }
  return groups;
}

function checkSnapshotCard(card, version, snapshot) {
  assert.ok(snapshot, `${version} requires an approved verification snapshot`);
  const {passed, parents} = snapshot.valueStreamVerification.counts;
  const recipes = snapshot.recipes.filter(recipe => recipe.releaseVerification).length;
  const html = card.replaceAll('<!-- -->', '');
  const counts = `${passed} of ${parents} value streams verified</a> · ${recipes} of ${snapshot.recipes.length} recipes succeeded`;
  assert.ok(html.includes(`href="/value-streams/?release=${version}">${counts}`), `${version} verification summary differs from snapshot`);
  const groups = downloadGroups(card, version);
  const files = groups.map(group => [...group[2].matchAll(/<a href="([^"]+)"[^>]*\sdownload[^>]*>([^<]+)<\/a>/g)]
    .map(link => [link[2], link[1]]));
  const downloads = format => verificationDownloadPath(snapshot, format);
  assert.deepEqual(files, [[['Capability Kit ZIP', downloads('zip')]], [['PDF', downloads('pdf')], ['MD', downloads('md')]]],
    `${version} must use the standard verification downloads`);
}

function shouldLinkReport(snapshot, index, publication) {
  if (!hasReadableVerificationReport(snapshot)) return false;
  const {release} = snapshot;
  const bundled = index.versions.find(row => row.version === release);
  const replay = bundled?.source?.currentVerification ? null : (publication.releaseStamps ?? [])
    .filter(row => row.version === release)
    .sort((left, right) => right.publicationRevision - left.publicationRevision)[0];
  return latestPublishedSnapshot(replay && {release, publishedAt: replay.publishedAt}, snapshot) === snapshot;
}

function checkHomeDownloadCards(home, index, publication, {out, verificationSnapshots}) {
  assert.ok(!home.includes('Release build verification'), 'release replay must not render as a second release section');
  const section = home.match(/<section aria-labelledby="releases">([\s\S]*?)<\/section>/)?.[1];
  assert.ok(section, 'missing Releases section');
  assert.doesNotMatch(section, /data-report|verification pending|href="\/reports\//i, 'Unapproved report on Releases');
  assert.ok(!existsSync(join(out, 'reports')), 'Unapproved report downloads in site output');
  const snapshots = new Map(verificationSnapshots.map(({release, current}) => [release, current.entry]));
  const rows = [...section.matchAll(/<li class="releaseRow"([^>]*)>([\s\S]*?)<\/li>/g)];
  const currentReports = new Set();
  const verifiedVersions = new Set();
  for (const [, attributes, card] of rows) {
    const version = card.match(/<span class="releaseVersion">([^<]+)<\/span>/)?.[1];
    assert.ok(version, 'Published release card is missing its version');
    assert.ok(!verifiedVersions.has(version), `${version} must have exactly one release card`);
    verifiedVersions.add(version);
    if (attributes) assert.equal(attributes, ' data-verification-only="true"', 'Unsupported release card format');
    const downloads = [...card.matchAll(/<a href="([^"]+)"[^>]*\sdownload(?:="")?[^>]*>(PDF|MD)<\/a>/g)];
    for (const [label, extension] of [['PDF', 'pdf'], ['MD', 'md']]) {
      const links = downloads.filter(link => link[2] === label);
      assert.equal(links.length, 1, `${version} must have one ${label} download button`);
      const href = links[0][1];
      assert.ok(href.startsWith('/') && !href.startsWith('//') && !href.includes('..') && href.endsWith('.' + extension),
        `${version} must link to a site ${label} file`);
      assert.ok(readFileSync(join(out, href)).length > 0, `${version} ${label} download must be nonempty`);
    }
    const snapshot = snapshots.get(version);
    if (attributes || shouldLinkReport(snapshot, index, publication)) {
      checkSnapshotCard(card, version, snapshot);
      currentReports.add(version);
    }
  }
  const verificationRoot = join(out, 'verification/value-streams');
  if (existsSync(verificationRoot)) {
    for (const release of readdirSync(verificationRoot)) {
      if (existsSync(join(verificationRoot, release, 'current.json'))) {
        assert.ok(verifiedVersions.has(release), `${release} verification snapshot must have a release card`);
      }
    }
  }
  const cards = rows.filter(match => !match[1]).map(match => match[2]);
  assert.equal(cards.length, index.versions.length, 'one release card per download version');
  for (const entry of index.versions) {
    const cardsForVersion = cards.filter(card => card.includes(`<span class="releaseVersion">${entry.version}</span>`));
    assert.equal(cardsForVersion.length, 1, `exactly one release card for ${entry.version}`);
    const card = cardsForVersion[0];
    const links = downloadGroups(card, entry.version).flatMap(group => [...group[2].matchAll(/<a href="([^"]+)"[^>]*\sdownload(?:="")?[^>]*>([^<]+)<\/a>/g)]
      .map(match => [match[2], match[1]]));
    if (currentReports.has(entry.version)) {
      assert.ok(card.includes(`href="${entry.files.zip.path}"`), `${entry.version} must retain its original Capability Kit download`);
    } else {
      assert.deepEqual(links, [['Capability Kit ZIP', entry.files.zip.path], ['PDF', entry.files.salesPdf.path], ['MD', entry.files.salesMd.path]],
        `${entry.version} must show its exactly one ZIP, PDF and MD download`);
    }
    for (const [, path] of links) readFileSync(join(out, path));
    const replay = (publication.releaseStamps ?? []).filter(row => row.version === entry.version)
      .sort((a, b) => b.publicationRevision - a.publicationRevision)[0];
    if (replay && !entry.source?.currentVerification) {
      const visible = card.replaceAll('<!-- -->', '');
      assert.ok(visible.includes(`${replay.counts.releaseStamped} of ${replay.counts.included} included capabilities`),
        `${entry.version} scoped replay totals must remain in its release card`);
      const operations = replayOperations(replay);
      assert.ok((operations ? visible.includes(operations.headline) && visible.includes(operations.breakdown)
        : visible.includes(`${replay.counts.failed} failed selections`) && visible.includes(`${replay.counts.notStamped} not stamped`)) &&
        visible.includes(`Human release sign-off: ${replay.approval.status}`),
      `${entry.version} failures, gaps and approval must remain visible`);
    }
  }
}

export function checkReleaseCorpusBuild({
  repo = root, out = join(repo, 'site/build'),
  verificationSnapshots = readVerificationSnapshots(pathToFileURL(join(repo, 'site/data/verification-snapshots') + '/')),
} = {}) {
  const publication = JSON.parse(readFileSync(join(repo, 'site/data/publication.json')));
  const stampBytes = readFileSync(join(repo, 'site/data/release-stamps-1.3.2.json'));
  const candidateStamps = JSON.parse(stampBytes);
  const stamps = validateReleaseStamps(candidateStamps, publication) === null ? null : candidateStamps;
  const corpora = loadReleaseCorpora({root: repo, publication});
  const releaseWork = loadReleaseWork({repo, publication});
  const expectedOut = mkdtempSync(join(tmpdir(), 'release-download-consistency-'));
  try {
    emitBundles(publication, expectedOut);
    if (stamps) writeFileSync(join(expectedOut, 'release-stamps-1.3.2.json'), stampBytes);
    const read = name => JSON.parse(readFileSync(join(repo, 'site/data', name)));
    const descriptions = validateDescriptions(read('descriptions.json'), publication);
    emitEvidence(publication, stamps, expectedOut, descriptions?.descriptions,
      read('sales-guidance.json'), read('value-streams.json'), corpora, loadVerificationReports(join(repo, 'site/static/verification-results')), releaseWork,
      read('release-recipe-map-1.4.1.json'));
    const expectedIndex = JSON.parse(readFileSync(join(expectedOut, 'evidence/index.json')));
    const index = JSON.parse(readFileSync(join(out, 'evidence/index.json')));
    assert.equal(index.schema, 'capability-evidence-downloads.v1');
    const sourceVersions = new Set([...publication.releases.map(row => row.version),
      ...(publication.releaseStamps ?? []).map(row => row.version), ...corpora.map(row => row.version),
      ...releaseWork.map(row => row.version), ...(stamps ? [stamps.targetRelease] : [])]);
    assert.deepEqual(new Set(index.versions.map(row => row.version)), sourceVersions,
      'every source release version needs one complete download');
    assert.deepEqual(index, expectedIndex, 'evidence index must match all current source versions and digests');
    const home = readFileSync(join(out, 'index.html'), 'utf8');
    checkHomeDownloadCards(home, index, publication, {out, verificationSnapshots});
    for (const entry of index.versions) {
      for (const [key, file] of Object.entries(entry.files)) {
        const bytes = readFileSync(join(out, file.path));
        assert.ok(bytes.equals(readFileSync(join(expectedOut, file.path))),
          `missing or stale ${entry.version}/${key}`);
        assert.equal(file.sha256, sha256(bytes), `built file digest ${entry.version}/${key}`);
        assert.equal(file.bytes, bytes.length, `built file bytes ${entry.version}/${key}`);
      }
      const unzipped = zipMembers(readFileSync(join(out, entry.files.zip.path)));
      for (const key of ['md', 'pdf', 'summaryMd', 'summaryPdf', 'salesMd', 'salesPdf']) {
        assert.ok(entry.files[key], `${entry.version} needs ${key}`);
        const file = entry.files[key], name = 'human-readable/' + file.path.split('/').at(-1);
        assert.ok(unzipped.get(name)?.equals(readFileSync(join(out, file.path))), `${entry.version} ZIP must include ${key}`);
      }
      for (const name of ['README.md', 'AGENTS.md', 'CLAUDE.md', 'SHA256SUMS']) assert.ok(unzipped.has(name), `missing ${name}`);
      assert.equal(unzipped.get('CLAUDE.md').toString(), '@AGENTS.md\n');
      assert.match(unzipped.get('AGENTS.md').toString(), /machine-readable\//);
      assert.match(unzipped.get('README.md').toString(), /AGENTS\.md/);
      const checksums = unzipped.get('SHA256SUMS').toString().trimEnd().split('\n').sort();
      assert.deepEqual(checksums, [...unzipped].filter(([name]) => name !== 'SHA256SUMS')
        .map(([name, bytes]) => `${sha256(bytes)}  ${name}`).sort(), `${entry.version} ZIP checksums`);
      if (entry.kind === 'release-corpus') {
        const corpus = corpora.find(row => row.version === entry.version);
        assert.deepEqual(entry.source, {catalogSha256: corpus.sha256, kitMergeCommit: corpus.kitMergeCommit,
          productTag: corpus.productTag, productCoreCommit: corpus.productCoreCommit,
          ...(corpus.currentVerification ? {currentVerification: {path: corpus.currentVerification.sourcePath, sha256: corpus.currentVerification.sourceSha256, counts: corpus.currentVerification.counts}} : {}),
          publicationBinding: null, humanReleaseApproval: 'not-established'}, 'corpus source binding');
        assert.ok(unzipped.get('machine-readable/release-corpus-catalog.json')?.equals(corpus.bytes), 'ZIP catalog must match reviewed corpus');
        assert.ok(unzipped.get('machine-readable/release-corpus-manifest.json')?.equals(corpus.manifestBytes), 'ZIP manifest must match reviewed corpus');
        assert.equal(JSON.parse(unzipped.get('machine-readable/release-corpus-manifest.json')).sha256,
          sha256(unzipped.get('machine-readable/release-corpus-catalog.json')), 'manifest must bind the exact catalog');
      } else if (entry.kind === 'release-replay') {
        const replay = [...publication.releaseStamps].filter(row => row.version === entry.version)
          .sort((a, b) => b.publicationRevision - a.publicationRevision)[0];
        assert.deepEqual(entry.source, {snapshotId: replay.id, publicationRevision: replay.publicationRevision,
          releaseSource: replay.source, humanReleaseApproval: replay.approval.status}, 'replay source binding');
        assert.ok(unzipped.get(`machine-readable/${replay.id}.bundle.json`)?.equals(
          readFileSync(join(out, 'release-stamps', replay.id, 'bundle.json'))), 'ZIP replay source');
      }
      if (entry.kind === 'release-stamps') assert.ok(unzipped.get(`machine-readable/release-stamps-${entry.version}.json`)?.equals(
        readFileSync(join(out, `release-stamps-${entry.version}.json`))), 'ZIP release stamp source');
    }
    assert.deepEqual(readFileSync(join(out, 'releases/index.json')), readFileSync(join(expectedOut, 'releases/index.json')),
      'publication index and provenance');
    const releaseIndex = JSON.parse(readFileSync(join(out, 'releases/index.json')));
    for (const row of releaseIndex.releases) {
      const bytes = readFileSync(join(out, row.bundle));
      assert.deepEqual(bytes, readFileSync(join(expectedOut, row.bundle)), `${row.id} publication bundle`);
      assert.equal(sha256(bytes), row.sha256, `${row.id} publication digest`);
      assert.deepEqual(readFileSync(join(out, row.bundle.replace(/\.json$/, '.md'))),
        readFileSync(join(expectedOut, row.bundle.replace(/\.json$/, '.md'))), `${row.id} readable bundle`);
    }
    if (existsSync(join(expectedOut, 'release-stamps/index.json'))) {
      assert.deepEqual(readFileSync(join(out, 'release-stamps/index.json')),
        readFileSync(join(expectedOut, 'release-stamps/index.json')), 'replay index and provenance');
      const snapshots = JSON.parse(readFileSync(join(out, 'release-stamps/index.json'))).snapshots;
      for (const row of snapshots) {
        const bytes = readFileSync(join(out, row.bundle));
        assert.deepEqual(bytes, readFileSync(join(expectedOut, row.bundle)), `${row.id} replay bundle`);
        assert.equal(sha256(bytes), row.sha256, `${row.id} replay digest`);
        assert.deepEqual(readFileSync(join(out, row.bundle.replace(/\.json$/, '.md'))),
          readFileSync(join(expectedOut, row.bundle.replace(/\.json$/, '.md'))), `${row.id} readable replay`);
      }
    }
    if (stamps) assert.deepEqual(readFileSync(join(out, 'release-stamps-1.3.2.json')), stampBytes,
      'standalone release stamp sidecar');
    console.log(`Checked ${index.versions.length} complete release downloads, ${corpora.length} corpus source(s), and all publication/replay refs`);
    return index.versions.length;
  } finally {
    rmSync(expectedOut, {recursive: true, force: true});
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  checkReleaseCorpusBuild();
}
