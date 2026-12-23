import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

// Only follow paths from the checked artifact returned by verifyDownload.
export async function verifyGroundingDownloads(reports, verifyDownload) {
  const bytes = await verifyDownload('/verification/value-streams/index.json');
  const index = JSON.parse(bytes.toString('utf8'));
  const files = index.versions.flatMap(({json, zip}) => [json, zip]);
  const remaining = new Set(reports);
  for (const {path} of files) remaining.delete(path);
  await Promise.all(files.map(async ({path, sha256}) => {
    const artifact = await verifyDownload(path);
    assert.equal(createHash('sha256').update(artifact).digest('hex'), sha256, 'Invalid digest for ' + path);
  }));
  await Promise.all([...remaining].map(verifyDownload));
}
