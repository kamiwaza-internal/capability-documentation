import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {appendFileSync, existsSync, readFileSync} from 'node:fs';
import {verifyGroundingDownloads, verifyReplayDownloads} from './verify-grounding-downloads.mjs';
import {snapshotRelease, verificationDownloadPath} from '../src/value-stream-snapshot.mjs';

const origin = 'https://capabilities.kamiwaza.dev';
const expected = JSON.parse(readFileSync(new URL('../build/evidence/index.json', import.meta.url)));
const clientId = process.env.CAPABILITY_SITE_ACCESS_CLIENT_ID;
const clientSecret = process.env.CAPABILITY_SITE_ACCESS_CLIENT_SECRET;
assert.equal(Boolean(clientId), Boolean(clientSecret), 'Configure both site access credentials together');
const headers = clientId ? {'CF-Access-Client-Id': clientId, 'CF-Access-Client-Secret': clientSecret} : {};
const revision = process.env.GITHUB_SHA;
assert.match(revision ?? '', /^[a-f0-9]{40}$/, 'Use the deployed commit to bypass stale cache entries');

async function fetchDeployment(path) {
  const url = new URL(path, origin);
  assert.equal(url.origin, origin, 'Download path escapes the capability site');
  assert.ok(url.pathname === '/' || url.pathname === '/release-notes.json' || url.pathname.startsWith('/evidence/') || url.pathname.startsWith('/verification/value-streams/') || url.pathname.startsWith('/release-stamps/'),
    'Download path escapes release evidence and verification');
  url.searchParams.set('deploy', revision);
  return fetch(url, {headers, redirect: 'manual', signal: AbortSignal.timeout(15000)});
}

async function verifyDownload(path) {
  const file = await fetchDeployment(path);
  assert.ok(file.ok, `Deployed ${path} returned HTTP ${file.status}`);
  const built = readFileSync(new URL('../build' + path, import.meta.url));
  assert.ok(Buffer.from(await file.arrayBuffer()).equals(built), `Deployed ${path} differs from the checked build`);
  return built;
}

const response = await fetchDeployment('/evidence/index.json');
const location = response.headers.get('location');
const accessRedirect = location && new URL(location, origin).hostname.endsWith('.cloudflareaccess.com');
if (accessRedirect && !clientId) {
  const warning = 'Cloudflare Access blocked live verification. Only the Pages artifact was checked.';
  console.warn('::warning::' + warning);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, warning + '\n');
} else {
  assert.ok(response.ok, `Deployed evidence index returned HTTP ${response.status}`);
  assert.deepEqual(await response.json(), expected, 'The live site serves a different evidence index');
  await verifyDownload('/release-notes.json');
  const home = await fetchDeployment('/');
  assert.ok(home.ok, 'Cannot verify deployed release cards');
  const releases = html => html.match(/<section aria-labelledby="releases">[\s\S]*?<\/section>/)?.[0];
  const built = releases(readFileSync(new URL('../build/index.html', import.meta.url), 'utf8'));
  assert.ok(built);
  assert.equal(releases(await home.text()), built, 'Live release cards differ from the checked build');
  await Promise.all(expected.versions.map(async ({version, files}) => {
    const zip = await fetchDeployment(files.zip.path);
    assert.ok(zip.ok, `Deployed ${version} ZIP returned HTTP ${zip.status}`);
    const hash = createHash('sha256').update(new Uint8Array(await zip.arrayBuffer())).digest('hex');
    assert.equal(hash, files.zip.sha256, `Deployed ${version} ZIP differs from the reviewed artifact`);
  }));
  const reports = Array.from(built.matchAll(/href="(\/verification\/value-streams\/[^"?]+\.(?:zip|pdf|md))"/g),
    match => match[1]);
  await verifyGroundingDownloads(reports, verifyDownload);
  if (existsSync(new URL('../build/release-stamps/index.json', import.meta.url))) {
    await verifyReplayDownloads(verifyDownload);
  }
  console.log(`Verified ${reports.length} verification downloads linked from Releases.`);
  console.log(`Verified the live evidence index and ${expected.versions.length} release ZIPs.`);
}

const snapshotPath = '/verification/value-streams/current.json';
const snapshot = JSON.parse(readFileSync(new URL('../build' + snapshotPath, import.meta.url)));
if (!accessRedirect || clientId) {
  const prefix = '/verification/value-streams/' + snapshot.recipeMap.release + '/';
  for (const path of [snapshotPath, prefix + 'current.json', prefix + snapshot.recipeMap.snapshot + '.json']) {
    const deployed = await fetchDeployment(path);
    assert.ok(deployed.ok, `Deployed verification JSON returned HTTP ${deployed.status}`);
    assert.deepEqual(await deployed.json(), snapshot, 'Live verification JSON differs from the approved artifact');
  }
  for (const format of ['zip', 'pdf', 'md']) {
    const path = verificationDownloadPath(snapshotRelease(snapshot), format);
    await verifyDownload(path);
  }
  console.log(`Verified the live ${snapshot.recipeMap.release} verification JSON, ZIP, PDF and Markdown.`);
}
