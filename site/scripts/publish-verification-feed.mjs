import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {comparePublishedTime, publishedNightly, snapshotRelease} from '../src/value-stream-snapshot.mjs';

const read = file => JSON.parse(readFileSync(file, 'utf8'));
const json = value => JSON.stringify(value, null, 2) + '\n';

function update(file, value, timeField) {
  if (existsSync(file) && comparePublishedTime(read(file)[timeField], value[timeField]) >= 0) return;
  writeFileSync(file, json(value));
}

export function publishVerificationFeed(root, {snapshot, nightly}) {
  if (!snapshot && !nightly) throw new Error('A reviewed verification result is required');
  const release = snapshot ? snapshotRelease(snapshot) : null;
  const latestNightly = nightly ? publishedNightly(nightly) : null;
  const base = resolve(root, 'verification/value-streams');
  mkdirSync(base, {recursive: true});
  if (release) {
    const directory = resolve(base, release.release);
    mkdirSync(directory, {recursive: true});
    const dated = resolve(directory, release.recipeSnapshotId + '.json');
    if (existsSync(dated)) {
      if (readFileSync(dated, 'utf8') !== json(snapshot)) throw new Error('An immutable snapshot already has different content');
    } else {
      writeFileSync(dated, json(snapshot), {flag: 'wx'});
    }
    update(resolve(directory, 'current.json'), snapshot, 'publishedAt');
    const current = resolve(base, 'current.json');
    const version = existsSync(current) ? read(current).recipeMap.release : release.release;
    const order = release.release.localeCompare(version, 'en', {numeric: true});
    if (order > 0) writeFileSync(current, json(snapshot));
    if (order === 0) update(current, snapshot, 'publishedAt');
  }
  if (latestNightly) update(resolve(base, 'nightly.json'), latestNightly, 'completedAt');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , event, checkout] = process.argv;
  if (!event || !checkout) throw new Error('Supply a GitHub event file and a feed checkout');
  publishVerificationFeed(checkout, read(event).client_payload ?? {});
}
