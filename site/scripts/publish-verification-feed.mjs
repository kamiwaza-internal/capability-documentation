import {createPublicKey, sign, verify} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {comparePublishedTime, publishedNightly, snapshotRelease} from '../src/value-stream-snapshot.mjs';
import {feedMessage, signingKey} from '../src/verification-feed-signature.mjs';

const read = file => JSON.parse(readFileSync(file, 'utf8'));
const json = value => JSON.stringify(value, null, 2) + '\n';

export function publishVerificationFeed(root, {snapshot, nightly}, privateKey) {
  if (!snapshot && !nightly) throw new Error('A reviewed verification result is required');
  const release = snapshot ? snapshotRelease(snapshot) : null;
  const latestNightly = nightly ? publishedNightly(nightly) : null;
  const base = resolve(root, 'verification/value-streams');
  const signingOptions = {key: privateKey, dsaEncoding: 'ieee-p1363'};
  const verificationOptions = {key: createPublicKey(privateKey), dsaEncoding: 'ieee-p1363'};
  const path = file => file.slice(resolve(root).length);
  const readPublished = file => {
    const {record, signature} = read(file);
    if (!record || !signature || !verify('sha256', feedMessage(path(file), record), verificationOptions, Buffer.from(signature, 'base64'))) {
      throw new Error('Existing verification feed signature is invalid');
    }
    return record;
  };
  const writePublished = (file, record, options) => {
    const signature = sign('sha256', feedMessage(path(file), record), signingOptions).toString('base64');
    writeFileSync(file, json({record, signature}), options);
  };
  const update = (file, value, timeField) => {
    if (existsSync(file) && comparePublishedTime(readPublished(file)[timeField], value[timeField]) >= 0) return;
    writePublished(file, value);
  };
  mkdirSync(base, {recursive: true});
  if (release) {
    const directory = resolve(base, release.release);
    mkdirSync(directory, {recursive: true});
    const dated = resolve(directory, release.recipeSnapshotId + '.json');
    if (existsSync(dated)) {
      if (json(readPublished(dated)) !== json(snapshot)) throw new Error('An immutable snapshot already has different content');
    } else {
      writePublished(dated, snapshot, {flag: 'wx'});
    }
    update(resolve(directory, 'current.json'), snapshot, 'publishedAt');
    const current = resolve(base, 'current.json');
    const version = existsSync(current) ? readPublished(current).recipeMap.release : release.release;
    const order = release.release.localeCompare(version, 'en', {numeric: true});
    if (order > 0) writePublished(current, snapshot);
    if (order === 0) update(current, snapshot, 'publishedAt');
  }
  if (latestNightly) update(resolve(base, 'nightly.json'), latestNightly, 'completedAt');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , event, checkout] = process.argv;
  if (!event || !checkout) throw new Error('Supply a GitHub event file and a feed checkout');
  const key = process.env.VERIFICATION_FEED_SIGNING_KEY;
  if (!key) throw new Error('Verification feed signing key is required');
  const {x, y} = createPublicKey(key).export({format: 'jwk'});
  if (x !== signingKey.x || y !== signingKey.y) throw new Error('Verification feed signing key does not match its public key');
  publishVerificationFeed(checkout, read(event).client_payload ?? {}, key);
}
