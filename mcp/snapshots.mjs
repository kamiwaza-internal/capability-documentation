import {readFile, readdir} from 'node:fs/promises';
import {currentSnapshotPath, fetchFeedSnapshot, latestPublishedSnapshot, snapshotFeed, snapshotRelease} from '../site/src/value-stream-snapshot.mjs';

export const site = 'https://capabilities.kamiwaza.dev';
export const releasePattern = /^\d{1,6}\.\d{1,6}\.\d{1,6}$/;
const data = new URL('../site/data/', import.meta.url);
const mapFilename = /^(release-recipe-map-)(\d+\.\d+\.\d+)\.json$/;
const read = async path => JSON.parse(await readFile(new URL(path, data), 'utf8'));
const fields = (row, keys) => Object.fromEntries(keys.map(key => [key, row[key]]));

export async function bundledSnapshot(release) {
  const maps = (await readdir(data)).map(file => file.match(mapFilename)).filter(Boolean);
  const version = release ?? maps.map(match => match[2]).sort((a, b) => b.localeCompare(a, 'en', {numeric: true}))[0];
  const map = maps.find(match => match[2] === version);
  if (!map) throw new Error('No bundled map for the requested release');
  const recipeMap = await read(map[0]);
  const publication = await read('publication.json');
  const snapshot = publication.releaseStamps
    .filter(row => row.version === version && row.source.sourceRevision === recipeMap.coreRevision && row.valueStreamVerification)
    .sort((a, b) => b.publicationRevision - a.publicationRevision)[0];
  if (!snapshot) throw new Error('No published verdicts for the requested map');
  return {
    data: {
      schema: 'public-value-stream-snapshot.v1',
      publishedAt: snapshot.publishedAt,
      recipeMap: {...recipeMap, snapshot: snapshot.id},
      capabilities: snapshot.capabilities.filter(row => row.disposition === 'included').map(row => ({
        id: row.id, title: row.title ?? row.id,
      })),
      recipeVerifications: snapshot.recipeVerifications.map(row => fields(row, ['id', 'revision', 'recipeSha256', 'scope', 'limits'])),
      valueStreamVerification: {
        counts: snapshot.valueStreamVerification.counts,
        passed: snapshot.valueStreamVerification.passed.map(row => fields(row, ['id', 'title'])),
      },
    },
    mapUrl: site + '/evidence/' + version + '/release-recipe-map.json',
    snapshotUrl: site + '/release-stamps/' + snapshot.id + '/bundle.json',
  };
}

export async function liveSnapshot(release, request = fetch, verify) {
  const path = release ? currentSnapshotPath.replace('/current.json', '/' + release + '/current.json') : currentSnapshotPath;
  const clientId = process.env.CAPABILITIES_ACCESS_CLIENT_ID;
  const secret = process.env.CAPABILITIES_ACCESS_CLIENT_SECRET;
  if (Boolean(clientId) !== Boolean(secret)) throw new Error('Cloudflare Access requires both service token fields');
  const headers = {accept: 'application/json'};
  if (clientId) {
    headers['CF-Access-Client-Id'] = clientId;
    headers['CF-Access-Client-Secret'] = secret;
  }
  const validate = (data, origin) => {
    const snapshot = snapshotRelease(data);
    if (release && release !== snapshot.release) throw new Error('The snapshot belongs to a different release');
    return {data, snapshot, snapshotUrl: origin + snapshot.snapshotPath};
  };
  const readOrigin = async () => {
    const response = await request(site + path, {headers, cache: 'no-cache', redirect: 'error', signal: AbortSignal.timeout(10_000)});
    if (!response.ok) throw new Error('The approved snapshot endpoint is unavailable');
    return validate(await response.json(), site);
  };
  const [feed, origin] = await Promise.allSettled([
    fetchFeedSnapshot(path, AbortSignal.timeout(10_000), request, verify).then(data => validate(data, snapshotFeed)),
    readOrigin(),
  ]);
  if (feed.status === 'fulfilled' && origin.status === 'fulfilled') {
    return latestPublishedSnapshot(origin.value.snapshot, feed.value.snapshot) === feed.value.snapshot ? feed.value : origin.value;
  }
  if (feed.status === 'fulfilled') return feed.value;
  if (origin.status === 'fulfilled') return origin.value;
  throw origin.reason;
}

export async function lookup({release, valueStreamId}, load) {
  if (release && !releasePattern.test(release)) throw new Error('Use a release in X.Y.Z format');
  const evidence = await load(release);
  const snapshot = snapshotRelease(evidence.data);
  if (release && release !== snapshot.release) throw new Error('The snapshot belongs to a different release');
  const map = evidence.data.recipeMap;
  const passedStreams = new Set(snapshot.valueStreamVerification.passed.map(row => row.id));
  const verdicts = new Map(snapshot.recipes.filter(row => row.releaseVerification)
    .map(row => [row.id, fields(row.releaseVerification, ['scope', 'limits'])]));
  const streams = map.streams.filter(row => !valueStreamId || row.id === valueStreamId);
  return {
    schema: 'kamiwaza.value-stream-lookup.v1',
    release: snapshot.release, publishedAt: snapshot.publishedAt, coreRevision: map.coreRevision,
    sources: {
      valueStreams: site + '/value-streams/',
      snapshot: evidence.snapshotUrl ?? site + snapshot.snapshotPath,
      ...(evidence.mapUrl ? {recipeMap: evidence.mapUrl} : {}),
    },
    counts: snapshot.valueStreamVerification.counts,
    valueStreams: streams.map(stream => ({
      id: stream.id, title: stream.title, verified: passedStreams.has(stream.id),
      recipes: stream.recipes.map(recipe => ({
        ...fields(recipe, ['id', 'title', 'definitionRevision', 'definitionSha256', 'steps']),
        succeeded: verdicts.has(recipe.id),
        verification: verdicts.get(recipe.id) ?? null,
      })),
    })),
  };
}
