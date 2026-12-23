import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

// Only follow paths from the checked artifact returned by verifyDownload.
export async function verifyGroundingDownloads(reports, verifyDownload) {
  const bytes = await verifyDownload('/verification/value-streams/index.json');
  const index = JSON.parse(bytes.toString('utf8'));
  const files = index.versions.flatMap(({json, zip}) => [json, zip]);
  const remaining = new Set(reports);
  for (const {path} of files) remaining.delete(path);
  await verifyFiles(files, verifyDownload);
  await Promise.all([...remaining].map(verifyDownload));
}

export async function verifyReplayDownloads(verifyDownload) {
  const bytes = await verifyDownload('/release-stamps/index.json');
  const index = JSON.parse(bytes.toString('utf8'));
  const files = index.snapshots.map(({bundle, sha256}) => ({path: bundle, sha256}));
  await verifyFiles(files, verifyDownload);
}

async function verifyFiles(files, verifyDownload) {
  async function verify({path, sha256}) {
    const artifact = await verifyDownload(path);
    assert.equal(createHash('sha256').update(artifact).digest('hex'), sha256, 'Invalid digest for ' + path);
  }
  for (let start = 0; start < files.length; start += 5) {
    await Promise.all(files.slice(start, start + 5).map(verify));
  }
}
