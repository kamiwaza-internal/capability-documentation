import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {notesFor} from './kit-release-notes.mjs';
import {agentKit} from './agent-kit.mjs';
import {toPdf, toZip} from './evidence-files.mjs';
import {replayFiles} from './replay-files.mjs';
import {readableVerificationReport, readerFiles} from './readable-verification-report.mjs';
import {unsafePublicText} from './public-output-privacy.mjs';
import {toMarkdown} from '../src/evidence.mjs';
import {comparePublishedTime, hasReadableVerificationReport, latestPublishedSnapshot, snapshotRelease, verificationDownloadPath, verificationKitPath} from '../src/value-stream-snapshot.mjs';

const source = new URL('../data/verification-snapshots/', import.meta.url);
const defaultOut = new URL('../build/', import.meta.url);
const versionPattern = /^[0-9]+\.[0-9]+\.[0-9]+$/;
const idPattern = /^postgres-[a-f0-9]{24}$/;
const read = location => readFileSync(location, 'utf8');

function canonicalJson(value) {
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + canonicalJson(value[key])).join(',') + '}';
  }
  return JSON.stringify(value);
}

export function proofSnapshotId(document) {
  const {snapshot: _snapshot, ...recipeMap} = document.recipeMap;
  const body = canonicalJson({...document, recipeMap});
  return 'postgres-' + createHash('sha256').update(body).digest('hex').slice(0, 24);
}

function validated(raw) {
  const data = JSON.parse(raw);
  const snapshot = snapshotRelease(data);
  const prose = [
    ...data.capabilities.map(row => row.title),
    ...data.valueStreamVerification.passed.map(row => row.title),
    ...data.recipeMap.streams.flatMap(stream => [stream.title, ...stream.recipes.map(recipe => recipe.title)]),
    ...data.recipeVerifications.flatMap(row => [row.scope, ...row.limits]),
  ];
  for (const value of prose) {
    const reason = unsafePublicText(value);
    assert.ok(!reason, 'Private text in a public verification snapshot: ' + reason);
  }
  assert.match(snapshot.release, versionPattern);
  assert.match(snapshot.recipeSnapshotId, idPattern);
  if (snapshot.recipeEvidence) {
    assert.equal(snapshot.recipeSnapshotId, proofSnapshotId(data), 'Snapshot ID must bind the approved recipe evidence');
  }
  return snapshot;
}

function importSnapshot(path) {
  const raw = JSON.stringify(JSON.parse(read(path)), null, 2) + '\n';
  const snapshot = validated(raw);
  const {release, recipeSnapshotId: id} = snapshot;
  const folder = new URL(release + '/', source);
  mkdirSync(folder, {recursive: true});
  const pointer = new URL('current.txt', folder);
  const files = readdirSync(folder);
  if (files.includes('current.txt')) {
    const previous = read(pointer).trim();
    assert.match(previous, idPattern);
    const current = validated(read(new URL(previous + '.json', folder)));
    assert.ok(comparePublishedTime(snapshot.publishedAt, current.publishedAt) >= 0,
      'Refusing to replace the current release with an older snapshot');
  }
  const file = id + '.json';
  const destination = new URL(file, folder);
  if (files.includes(file)) {
    assert.deepEqual(JSON.parse(read(destination)), JSON.parse(raw), 'An immutable snapshot already has different content');
  } else {
    writeFileSync(destination, raw, {flag: 'wx'});
  }
  writeFileSync(pointer, id + '\n');
}

export function readVerificationSnapshots(root = source) {
  if (!existsSync(root)) return [];
  return readdirSync(root).sort().map(release => {
    assert.match(release, versionPattern);
    const folder = new URL(release + '/', root);
    const pointer = read(new URL('current.txt', folder)).trim();
    assert.match(pointer, idPattern);
    const entries = readdirSync(folder).filter(name => name !== 'current.txt').map(filename => {
      assert.match(filename, /^postgres-[a-f0-9]{24}\.json$/);
      const raw = read(new URL(filename, folder));
      const entry = validated(raw);
      assert.equal(entry.release, release, 'Snapshot is in the wrong release directory');
      assert.equal(entry.recipeSnapshotId + '.json', filename, 'Snapshot ID must match its filename');
      return {filename, raw, entry};
    });
    const current = entries.find(({entry}) => entry.recipeSnapshotId === pointer);
    assert.ok(current, 'Missing current snapshot for ' + release);
    assert.ok(entries.every(({entry}) => comparePublishedTime(current.entry.publishedAt, entry.publishedAt) >= 0),
      'Current verification snapshot is older than a retained snapshot for ' + release);
    return {release, current, entries};
  });
}

function fullVerificationKit(record, report, {records, replay}, offline = false) {
  return verificationKit(record, report, [...replay, ...readerFiles(record.entry, records, offline)], offline);
}

export function verificationKit({entry, raw, baseline}, report = verificationReport(entry), attachments = [], offline = false) {
  const {release, publishedAt, recipeSnapshotId, recipeCoreRevision, valueStreamVerification, recipes} = entry;
  const {passed, parents} = valueStreamVerification.counts;
  const succeeded = recipes.filter(recipe => recipe.releaseVerification).length;
  const title = offline ? `Kamiwaza Capability Kit ${release}` : `Kamiwaza ${release} verification kit`;
  const files = [
    {name: 'README.md', data: `# ${title}

${passed} of ${parents} value streams verified. ${succeeded} recipes succeeded.

- Snapshot: \`${recipeSnapshotId}\`
- Published: ${publishedAt}
- Core revision: \`${recipeCoreRevision}\`

Read verification.json for the mapped value streams, recipes, capability links, outcomes and scope.
Use these results only for the recorded release and scope. Technical verification does not confer release approval.
SHA256SUMS lists the checksum of each file in the kit.
`},
    {name: 'verification.json', data: raw},
  ];
  if (offline || entry.recipeEvidence) {
    files.push({name: 'AGENTS.md', data: 'Read verification.json and results.md for the approved release. Cite the snapshot, recipe, scenario and scope. Keep the evidence basis and original date.\n'},
      {name: 'results.md', data: report.md}, {name: 'results.pdf', data: report.pdf});
  }
  if (attachments.length) {
    files[0].data += '\n[Browse replay guides and approved checks](replay/README.md)\n';
    for (const file of attachments.filter(file => file.name.startsWith('human-readable/') && file.name.endsWith('.md'))) {
      const title = file.data.split('\n')[0].replace(/^# /, '');
      files[0].data += '\n- ' + title + ' · [PDF](' + file.name.replace('.md', '.pdf') + ') · [Markdown](' + file.name + ')';
    }
    files.push(...attachments);
  }
  if (offline) {
    files[0].data += '\nRead the results in human-readable/ and the source snapshot in machine-readable/. Root copies are identical.\n';
    files[0].data += '\nStart with AGENTS.md and SKILL.md for offline answers. The indexes describe this snapshot only.\n';
    const {releaseIdentitySha256} = JSON.parse(raw);
    return agentKit(files, {version: release, kind: 'recipe-snapshot', snapshot: recipeSnapshotId,
      publishedAt, coreRevision: recipeCoreRevision, releaseIdentitySha256: releaseIdentitySha256 ?? null},
      baseline ? {before: baseline, after: {entry, raw}} : undefined);
  }
  const checksums = files.map(({name, data}) => createHash('sha256').update(data).digest('hex') + '  ' + name);
  return toZip([...files, {name: 'SHA256SUMS', data: checksums.join('\n') + '\n'}]);
}

function verificationReport(entry) {
  const {release, publishedAt, recipeSnapshotId, recipeCoreRevision, valueStreamVerification, recipes} = entry;
  const {passed, parents, failed, incomplete, not_run, undefined: undefinedCount} = valueStreamVerification.counts;
  const title = `Kamiwaza ${release} verification report`;
  const verifiedRecipes = recipes.filter(recipe => recipe.releaseVerification);
  const proofs = new Map((entry.recipeEvidence ?? []).map(proof => [proof.id, proof]));
  const blocks = [
    {type: 'h', level: 1, text: title},
    {type: 'p', text: `${passed} of ${parents} value streams verified. ${verifiedRecipes.length} of ${recipes.length} mapped recipes succeeded.`},
    {type: 'p', text: `Value stream coverage includes ${failed} failed, ${incomplete} incomplete, ${not_run} not run and ${undefinedCount} without a mapped recipe.`},
    {type: 'p', text: `Snapshot ${recipeSnapshotId} published ${publishedAt}. Core revision ${recipeCoreRevision}.`},
    {type: 'p', text: 'Technical verification covers the recorded scope for this release. Human release approval is separate.'},
    ...(entry.releaseIdentitySha256 ? [{type: 'p', text: `Release identity SHA-256 ${entry.releaseIdentitySha256}.`}] : []),
    {type: 'h', level: 2, text: 'Verified value streams'},
    ...(passed ? valueStreamVerification.passed.map(stream => ({type: 'li', level: 0, text: stream.title}))
      : [{type: 'p', text: 'No value stream has a published pass.'}]),
    {type: 'h', level: 2, text: 'Mapped recipes'},
    ...recipes.flatMap(recipe => {
      const outcome = recipe.releaseVerification;
      return [
        {type: 'h', level: 3, text: recipe.title},
        {type: 'p', text: `${recipe.parentTitle} · ${outcome ? 'Succeeded' : 'No published pass'}`},
        ...(outcome ? [{type: 'p', text: outcome.scope}, ...outcome.limits.map(text => ({type: 'li', level: 0, text})), ...proofBlocks(proofs.get(recipe.id))] : []),
      ];
    }),
  ];
  return {md: toMarkdown(blocks), pdf: toPdf(blocks, {title, footer: `Kamiwaza ${release} verification`})};
}

function proofBlocks(proof) {
  if (!proof) return [];
  const observed = proof.observedAt ? `Observed ${proof.observedAt}` : 'Original observation time unavailable';
  return [
    {type: 'p', text: `${observed}. Evaluated ${proof.evaluatedAt}. Source ${proof.source}, basis ${proof.basis}.`},
    {type: 'p', text: `Attempt seal SHA-256 ${proof.attemptSha256}. Original mapping ${proof.originalMappingCommit}. Evaluated mapping ${proof.evaluatedMappingCommit}.`},
    ...proof.checks.map(check => ({type: 'li', level: 0,
      text: `${check.stepId} / ${check.scenario}: ${check.passedChecks} passed`})),
  ];
}

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

// Discovery only. Keep the approved step links intact, including uses-only links.
// Consumers must join to the original snapshot for outcomes, dates and limits.
function groundingEntry({entry, raw}, out) {
  const zip = verificationDownloadPath(entry);
  const bytes = readFileSync(new URL(zip.slice(1), out));
  return {
    version: entry.release,
    snapshot: entry.recipeSnapshotId,
    publishedAt: entry.publishedAt,
    json: {path: entry.snapshotPath, sha256: sha256(raw)},
    zip: {path: zip, sha256: sha256(bytes)},
    operations: entry.recipes.map(({id, title, definitionRevision, definitionSha256, steps}) => ({
      id, title, definitionRevision, definitionSha256, steps,
    })),
  };
}

export function groundingIndex(releases, out) {
  const versions = releases.map(({current}) => groundingEntry(current, out));
  versions.sort((a, b) => b.version.localeCompare(a.version, 'en', {numeric: true}));
  return {schema: 'capability-grounding-index.v1', versions};
}

export function stageVerificationSnapshots(out = defaultOut, check = false) {
  const build = new URL('verification/value-streams/', out);
  const output = check
    ? (file, bytes) => assert.ok(readFileSync(file).equals(Buffer.from(bytes)),
      'Deployed verification artifact differs from its approved source')
    : writeFileSync;
  let latest;
  const releases = readVerificationSnapshots();
  for (const {release, current, entries} of releases) {
    const target = new URL(release + '/', build);
    if (!check) mkdirSync(target, {recursive: true});
    const baseline = releases.find(row => row.release === notesFor(release)?.baseline)?.current;
    for (const item of entries) {
      const record = item === current && baseline ? {...item, baseline} : item;
      output(new URL(record.filename, target), record.raw);
      const report = verificationReport(record.entry);
      output(new URL(verificationKitPath(record.filename), target), verificationKit(record, report));
      for (const [format, bytes] of Object.entries(report)) {
        output(new URL(verificationKitPath(record.filename, format), target), bytes);
      }
      const agentPath = new URL(verificationDownloadPath(record.entry).slice(1), out);
      if (!check) mkdirSync(new URL('.', agentPath), {recursive: true});
      if (!hasReadableVerificationReport(record.entry)) {
        output(agentPath, verificationKit(record, report, [], true));
      } else {
        const readable = readableVerificationReport(record.entry);
        for (const [format, bytes] of Object.entries({...readable, zip: verificationKit(record, readable)})) {
          output(new URL(record.filename.replace('.json', '-report-v1.' + format), target), bytes);
        }
        const updated = readableVerificationReport(record.entry, true);
        const {records, replay} = replayFiles(record.entry);
        output(new URL(record.filename.replace('.json', '-report-v2.zip'), target), verificationKit(record, updated, replay));
        output(agentPath, fullVerificationKit(record, updated, {records, replay}, true));
        output(new URL(record.filename.replace('.json', '-report-v3.zip'), target),
          fullVerificationKit(record, updated, {records, replay}));
        for (const [format, bytes] of Object.entries(updated)) {
          const name = verificationDownloadPath(record.entry, format).split('/').at(-1);
          output(new URL(name, target), bytes);
        }
      }
    }
    output(new URL('current.json', target), current.raw);
    if (latestPublishedSnapshot(latest?.entry, current.entry) === current.entry) latest = current;
  }
  if (!check) mkdirSync(build, {recursive: true});
  if (latest) output(new URL('current.json', build), latest.raw);
  output(new URL('index.json', build), JSON.stringify(groundingIndex(releases, out)) + '\n');
}

const entrypoint = process.argv[1];
if (entrypoint && existsSync(entrypoint) && import.meta.url === pathToFileURL(realpathSync(entrypoint)).href) {
  const [mode, path, ...extra] = process.argv.slice(2);
  if (mode === '--import' && path && !extra.length) importSnapshot(path);
  else if (mode === '--bundle' && path && !extra.length) {
    const raw = read(path);
    const entry = validated(raw);
    assert.ok(hasReadableVerificationReport(entry), 'Bundle requires an approved 1.4.x proof snapshot');
    process.stdout.write(fullVerificationKit({entry, raw}, readableVerificationReport(entry, true), replayFiles(entry)));
  }
  else if (mode === '--report' && path && extra.length === 1) {
    const entry = validated(read(path));
    assert.ok(hasReadableVerificationReport(entry), 'Readable reports require an approved 1.4.x proof snapshot');
    const report = readableVerificationReport(entry);
    const destination = pathToFileURL(realpathSync(extra[0]) + '/');
    for (const [format, bytes] of Object.entries(report)) writeFileSync(new URL('results.' + format, destination), bytes, {flag: 'wx'});
  }
  else if (mode === undefined || (mode === '--check' && !path)) stageVerificationSnapshots(defaultOut, mode === '--check');
  else throw new Error('Usage: stage-verification-snapshots.mjs [--import approved.json | --bundle approved.json | --report approved.json output-dir | --check]');
}
