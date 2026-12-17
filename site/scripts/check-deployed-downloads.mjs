import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {appendFileSync, readFileSync} from 'node:fs';
import {verificationKitPath} from '../src/value-stream-snapshot.mjs';

import {checkObservationLinks, observationFiles} from './verification-reports.mjs';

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
  assert.ok(url.pathname === '/' || url.pathname.startsWith('/reports/') || url.pathname.startsWith('/evidence/') || url.pathname.startsWith('/verification/value-streams/'),
    'Download path escapes release evidence and verification');
  url.searchParams.set('deploy', revision);
  return fetch(url, {headers, redirect: 'manual', signal: AbortSignal.timeout(15000)});
}

const response = await fetchDeployment('/evidence/index.json');
const location = response.headers.get('location');
const accessRedirect = location && new URL(location, origin).hostname.endsWith('.cloudflareaccess.com');
if (accessRedirect && !clientId) {
  const warning = 'Cloudflare Access blocked live verification. Only the Pages artifact was checked. Confirm the release cards and downloads in an authenticated browser.';
  console.warn('::warning::' + warning);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, warning + '\n');
} else {
  assert.ok(response.ok, `Deployed evidence index returned HTTP ${response.status}`);
  assert.deepEqual(await response.json(), expected, 'The live site serves a different evidence index');
  const home = await fetchDeployment('/');
  assert.ok(home.ok, 'Cannot verify deployed release cards');
  checkObservationLinks(await home.text());
  for (const file of observationFiles()) {
    const response = await fetchDeployment(file.path);
    assert.ok(response.ok && file.bytes.equals(Buffer.from(await response.arrayBuffer())), 'Live download differs: ' + file.path);
  }
  await Promise.all(expected.versions.map(async ({version, files}) => {
    const zip = await fetchDeployment(files.zip.path);
    assert.ok(zip.ok, `Deployed ${version} ZIP returned HTTP ${zip.status}`);
    const hash = createHash('sha256').update(new Uint8Array(await zip.arrayBuffer())).digest('hex');
    assert.equal(hash, files.zip.sha256, `Deployed ${version} ZIP differs from the reviewed artifact`);
  }));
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
    const path = verificationKitPath(prefix + snapshot.recipeMap.snapshot + '.json', format);
    const file = await fetchDeployment(path);
    assert.ok(file.ok, `Deployed verification ${format.toUpperCase()} returned HTTP ${file.status}`);
    assert.ok(Buffer.from(await file.arrayBuffer()).equals(readFileSync(new URL('../build' + path, import.meta.url))),
      `Live verification ${format.toUpperCase()} differs from the approved artifact`);
  }
  console.log(`Verified the live ${snapshot.recipeMap.release} verification JSON, ZIP, PDF and Markdown.`);
}
