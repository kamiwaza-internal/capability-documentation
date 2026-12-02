import assert from 'node:assert/strict';
import {mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {comparePublishedTime, latestPublishedSnapshot, snapshotRelease} from '../src/value-stream-snapshot.mjs';

const source = new URL('../data/verification-snapshots/', import.meta.url);
const build = new URL('../build/verification/value-streams/', import.meta.url);
const versionPattern = /^[0-9]+\.[0-9]+\.[0-9]+$/;
const idPattern = /^postgres-[a-f0-9]{24}$/;
const read = location => readFileSync(location, 'utf8');

function validated(raw) {
  const snapshot = snapshotRelease(JSON.parse(raw));
  assert.match(snapshot.release, versionPattern);
  assert.match(snapshot.recipeSnapshotId, idPattern);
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

function stageSnapshots(check) {
  const output = check
    ? (file, raw) => assert.equal(read(file), raw, 'Deployed snapshot artifact differs from its approved source')
    : writeFileSync;
  let latest;
  let latestRaw;
  for (const release of readdirSync(source).sort()) {
    assert.match(release, versionPattern);
    const folder = new URL(release + '/', source);
    const current = read(new URL('current.txt', folder)).trim();
    assert.match(current, idPattern);
    const target = new URL(release + '/', build);
    if (!check) mkdirSync(target, {recursive: true});
    let matched = false;
    for (const filename of readdirSync(folder).filter(name => name !== 'current.txt')) {
      assert.match(filename, /^postgres-[a-f0-9]{24}\.json$/);
      const raw = read(new URL(filename, folder));
      const entry = validated(raw);
      assert.equal(entry.release, release, 'Snapshot is in the wrong release directory');
      assert.equal(entry.recipeSnapshotId + '.json', filename, 'Snapshot ID must match its filename');
      output(new URL(filename, target), raw);
      if (entry.recipeSnapshotId === current) {
        matched = true;
        output(new URL('current.json', target), raw);
        if (latestPublishedSnapshot(latest, entry) === entry) {
          latest = entry;
          latestRaw = raw;
        }
      }
    }
    assert.ok(matched, 'Missing current snapshot for ' + release);
  }
  if (latest) output(new URL('current.json', build), latestRaw);
}

const [mode, path, ...extra] = process.argv.slice(2);
if (mode === '--import' && path && !extra.length) importSnapshot(path);
else if (mode === undefined || (mode === '--check' && !path)) stageSnapshots(mode === '--check');
else throw new Error('Usage: stage-verification-snapshots.mjs [--import approved.json | --check]');
