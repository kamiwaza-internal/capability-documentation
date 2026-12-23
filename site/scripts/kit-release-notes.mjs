import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {toMarkdown} from '../src/evidence.mjs';
import {toPdf} from './evidence-files.mjs';
import {assertPublicOutputSafe} from './public-output-privacy.mjs';

export const notesBytes = readFileSync(new URL('../data/release-notes.json', import.meta.url));
assertPublicOutputSafe(notesBytes);
const catalog = JSON.parse(notesBytes);
const sha = data => createHash('sha256').update(data).digest('hex');
const json = (name, value) => ({name: 'machine-readable/' + name + '.json', data: JSON.stringify(value, null, 2) + '\n'});

export function notesFor(version) {
  const record = catalog[version];
  if (!record) return null;
  assert.equal(record.version, version);
  assert.equal(record.source.url, 'https://docs.kamiwaza.ai/' + version + '/release-notes');
  assert.match(record.source.commit, /^[a-f0-9]{40}$/);
  assert.match(record.source.tree, /^[a-f0-9]{40}$/);
  assert.match(record.source.pageSha256, /^[a-f0-9]{64}$/);
  assert.ok(record.sections.length);
  assert.ok(record.baseline === null || /^\d+\.\d+\.\d+$/.test(record.baseline));
  assert.notEqual(record.baseline, version);
  return record;
}

function snapshotSummary({entry, raw}) {
  return {version: entry.release, snapshot: entry.recipeSnapshotId, publishedAt: entry.publishedAt,
    sha256: sha(raw), streams: entry.valueStreamVerification.counts,
    recipePasses: entry.recipes.filter(row => row.releaseVerification).length};
}

// Compare the same recipe definitions only. A missing pass is not a failed run.
export function compareCoverage(before, after) {
  const previous = new Map(before.entry.recipes.map(row => [row.id, row]));
  const changes = [];
  for (const row of after.entry.recipes) {
    const old = previous.get(row.id);
    previous.delete(row.id);
    const base = {id: row.id, title: row.title};
    if (!old) changes.push({...base, change: 'only-mapped-in-target'});
    else if (old.definitionSha256 !== row.definitionSha256 || old.definitionRevision !== row.definitionRevision) {
      changes.push({...base, change: 'different-definition'});
    } else if (Boolean(old.releaseVerification) !== Boolean(row.releaseVerification)) {
      changes.push({...base, change: row.releaseVerification ? 'only-passed-in-target' : 'only-passed-in-baseline'});
    }
  }
  for (const {id, title} of previous.values()) changes.push({id, title, change: 'only-mapped-in-baseline'});
  return {before: snapshotSummary(before), after: snapshotSummary(after), changes};
}

function documents(record, comparison) {
  const {version, baseline, source, sections} = record;
  const title = 'Kamiwaza ' + version + ' release notes';
  const blocks = [
    {type: 'h', level: 1, text: title},
    {type: 'p', text: baseline ? 'Published changes from ' + baseline + '.' : 'The notes give no exact comparison version for this release.'},
    {type: 'p', text: 'Product changes are separate from test results. See the linked release notes for full context and upgrade instructions.'},
    {type: 'p', text: source.url},
    ...sections.flatMap(({heading, items}) => [{type: 'h', level: 2, text: heading},
      ...items.map(text => ({type: 'li', level: 0, text}))]),
  ];
  if (comparison) {
    blocks.push({type: 'h', level: 2, text: 'Verification coverage'},
      {type: 'p', text: 'These snapshots may cover different workflows. A missing pass does not establish a regression.'});
    for (const {version, streams, recipePasses, snapshot} of [comparison.before, comparison.after]) {
      blocks.push({type: 'li', level: 0, text: `${version} recorded ${recipePasses} recipe passes and ${streams.passed} of ${streams.parents} verified streams (${snapshot}).`});
    }
  }
  return [{name: 'human-readable/release-notes.md', data: toMarkdown(blocks)},
    {name: 'human-readable/release-notes.pdf', data: toPdf(blocks, {title, footer: title})}];
}

export function releaseFiles(version, pair) {
  const record = notesFor(version);
  if (!record) return {manifest: {status: 'unavailable', version}, files: [],
    guide: 'Published release notes are unavailable for this exact version. Do not infer product changes.'};
  const {source, baseline, sections} = record;
  if (pair) {
    assert.equal(pair.before.entry.release, baseline);
    assert.equal(pair.after.entry.release, version);
  }
  const verification = pair ? compareCoverage(pair.before, pair.after) : null;
  const changelog = json('changelog', record);
  const delta = json('version-delta', {version, baseline, product: sections.map(({category, heading, items}, index) =>
    ({category, heading, count: items.length, source: 'changelog.json#/sections/' + index})), verification,
    limits: 'Only matching recipe revisions and hashes are comparable. Missing passes do not imply failure or removal. Null means unavailable.'});
  return {
    manifest: {version, status: 'published', baseline, source, changelogSha256: sha(changelog.data), deltaSha256: sha(delta.data)},
    files: [changelog, delta, ...documents(record, verification)],
    guide: 'For product changes read human-readable/release-notes.md or release-notes.pdf and machine-readable/changelog.json. Use machine-readable/version-delta.json for the stated baseline and any comparable verification coverage. Release notes confer no test credit.',
  };
}
