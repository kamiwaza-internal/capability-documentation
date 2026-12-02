// The feed serves approved projections and retains a dated copy of each snapshot.
import {count, id, instant, list, requireValue, shape, text, unique} from '../scripts/local-stamps.mjs';
import {assertPublicOutputSafe} from '../scripts/public-output-privacy.mjs';
import {releaseMapRecipes, validateReleaseRecipeMap} from '../scripts/release-recipe-map.mjs';

const base = '/verification/value-streams';
export const currentSnapshotPath = base + '/current.json';
export const nightlySnapshotPath = base + '/nightly.json';
export const snapshotFeed = 'https://raw.githubusercontent.com/kamiwaza-internal/capability-documentation/refs/heads/chore/verification-snapshots';

export function snapshotRelease(snapshot) {
  shape(snapshot, ['schema', 'publishedAt', 'recipeMap', 'capabilities', 'recipeVerifications', 'valueStreamVerification']);
  requireValue(snapshot.schema === 'public-value-stream-snapshot.v1', 'Unsupported value-stream snapshot');
  instant(snapshot.publishedAt);
  const {recipeMap, capabilities, recipeVerifications, valueStreamVerification} = snapshot;
  const {release, coreRevision, snapshot: snapshotId} = recipeMap;
  shape(valueStreamVerification, ['counts', 'passed']);
  const counts = valueStreamVerification.counts;
  const states = ['passed', 'failed', 'incomplete', 'not_run', 'undefined'];
  shape(counts, ['parents', ...states]);
  Object.values(counts).forEach(count);
  const passed = list(valueStreamVerification.passed, 100);
  for (const row of passed) {
    shape(row, ['id', 'title']);
    text(row.id);
    text(row.title);
  }
  unique(passed.map(row => row.id));
  requireValue(passed.length === counts.passed && states.reduce((sum, state) => sum + counts[state], 0) === counts.parents,
    'Value-stream totals do not reconcile');

  for (const cap of list(capabilities, 1000)) {
    shape(cap, ['id', 'title']);
    requireValue(typeof cap.id === 'string' && id.test(cap.id), 'Invalid capability ID');
    text(cap.title);
  }
  unique(capabilities.map(cap => cap.id));
  const renderedCapabilities = capabilities.map(cap => ({...cap, disposition: 'included'}));
  for (const verdict of list(recipeVerifications, 1000)) {
    shape(verdict, ['id', 'revision', 'recipeSha256', 'scope', 'limits']);
    text(verdict.scope);
    list(verdict.limits, 50).forEach(text);
  }
  unique(recipeVerifications.map(verdict => verdict.id));
  const entry = {
    id: snapshotId, version: release, publicationRevision: 1,
    source: {ref: 'v' + release, sourceRevision: coreRevision},
    capabilities: renderedCapabilities, recipeVerifications, valueStreamVerification,
  };
  validateReleaseRecipeMap(recipeMap, {releaseStamps: [entry]});
  assertPublicOutputSafe(JSON.stringify(snapshot));
  const snapshotPath = base + '/' + release + '/' + snapshotId + '.json';
  return {
    release, capabilities: renderedCapabilities, recipes: releaseMapRecipes(recipeMap, entry),
    establishedScopedProofs: [], sourceStreamCount: recipeMap.sourceStreamCount,
    valueStreamVerification, snapshotPath, publishedAt: snapshot.publishedAt,
    recipeSnapshotId: snapshotId, recipeCoreRevision: coreRevision,
    sourceIdentity: [`Publication ${snapshotId}`, `Core revision ${coreRevision}`], gaps: [],
  };
}

export function withBundledCapabilityDetails(snapshot, releases) {
  const matching = releases.find(release => release.release === snapshot.release
    && release.recipeSnapshotId === snapshot.recipeSnapshotId
    && release.recipeCoreRevision === snapshot.recipeCoreRevision);
  if (!matching) return snapshot;
  const details = new Map(matching.capabilities.map(cap => [cap.id, cap.details]));
  return {...snapshot, capabilities: snapshot.capabilities.map(cap => ({...cap, details: details.get(cap.id)}))};
}

export function latestPublishedSnapshot(previous, incoming) {
  if (!previous) return incoming;
  const order = incoming.release.localeCompare(previous.release, 'en', {numeric: true});
  if (order < 0 || (order === 0 && Date.parse(previous.publishedAt) > Date.parse(incoming.publishedAt))) return previous;
  return incoming;
}

export async function fetchValueStreamSnapshot(signal, request = fetch) {
  const response = await request(currentSnapshotPath, {signal, cache: 'no-cache', redirect: 'error'});
  if (!response.ok) throw new Error('The current value-stream snapshot is unavailable');
  return snapshotRelease(await response.json());
}

export async function fetchPublishedSnapshot(signal, request = fetch) {
  try {
    const response = await request(snapshotFeed + currentSnapshotPath, {
      signal, cache: 'no-cache', credentials: 'omit', redirect: 'error',
    });
    if (!response.ok) throw new Error('Published verification feed is unavailable');
    const snapshot = snapshotRelease(await response.json());
    return {...snapshot, snapshotPath: snapshotFeed + snapshot.snapshotPath};
  } catch (error) {
    if (signal?.aborted) throw error;
    return fetchValueStreamSnapshot(signal, request);
  }
}

export function publishedNightly(data) {
  shape(data, ['schema', 'completedAt', 'runUrl', 'coreRevision', 'result']);
  requireValue(data.schema === 'published-kajiya-nightly.v1' && data.result === 'passed',
    'Unsupported published nightly result');
  instant(data.completedAt);
  requireValue(typeof data.runUrl === 'string' &&
    /^https:\/\/github\.com\/kamiwaza-internal\/kajiya\/actions\/runs\/[0-9]+(?:\/attempts\/[0-9]+)?$/.test(data.runUrl),
    'Invalid Kajiya run link');
  requireValue(typeof data.coreRevision === 'string' && /^[a-f0-9]{40}$/.test(data.coreRevision), 'Invalid nightly Core revision');
  return data;
}

export async function fetchPublishedNightly(signal, request = fetch) {
  const response = await request(snapshotFeed + nightlySnapshotPath, {
    signal, cache: 'no-cache', credentials: 'omit', redirect: 'error',
  });
  if (!response.ok) throw new Error('Published nightly is unavailable');
  return publishedNightly(await response.json());
}
