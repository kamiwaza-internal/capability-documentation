// Offline readback. Both pins come from the caller's frozen comparison inputs.
import {createHash} from 'node:crypto';
import {requireValue, shape} from './local-stamps.mjs';
import {readHistoricalSnapshot} from './read-historical-snapshot.mjs';

const sysadmin = 'SysAdmin:Manage-Users-and-Access-Control';
const operator = 'Operator:VS4';
const pilot = new Map([
  [sysadmin, ['local-user-administration-sdk', 'personal-access-token-lifecycle-sdk', 'session-revocation-sdk']],
  [operator, ['rebac-decisions-sdk']],
]);
const labels = {
  passed: 'All required checks passed in one attempt.',
  failed: 'A required check failed in the decisive attempt.',
  incomplete: 'Observed results left required checks or their mapping incomplete.',
  not_run: 'No results matched the required checks.',
};

function approvedMembership(snapshot) {
  const passedStreams = new Set(snapshot.valueStreamVerification.passed.map(row => row.id));
  const membership = new Map();
  for (const [streamId, suffixes] of pilot) {
    const recipes = snapshot.recipes.filter(recipe => recipe.parentId === streamId);
    const byId = new Map(recipes.map(recipe => [recipe.id, recipe]));
    const ids = suffixes.map(suffix => streamId + ':' + suffix);
    requireValue(recipes.length === ids.length && ids.every(id => byId.has(id)),
      'Historical snapshot does not contain exactly the pilot recipes');
    membership.set(streamId, new Map([
      [null, passedStreams.has(streamId)],
      ...ids.map(id => [id, Boolean(byId.get(id).releaseVerification)]),
    ]));
  }
  return membership;
}

function consistentVerdicts(stream, recipes) {
  if (recipes.length === 1) return stream === recipes[0];
  switch (stream) {
    case 'passed': return recipes.every(status => status === 'passed');
    // An older stream failure can coexist with newer passing recipe attempts.
    case 'failed': return recipes.some(status => status === 'failed' || status === 'passed');
    case 'incomplete': return !recipes.includes('failed') && recipes.some(status => status !== 'not_run');
    case 'not_run': return recipes.every(status => status === 'not_run');
    default: return false;
  }
}

function checkStreamVerdicts(statuses, counts) {
  const remaining = {...counts};
  for (const scoped of statuses.values()) {
    const stream = scoped.get(null);
    remaining[stream] -= 1;
    requireValue(remaining[stream] >= 0, 'Pilot stream verdicts exceed historical aggregate counts');
    const recipes = [...scoped].filter(([id]) => id !== null).map(([, status]) => status);
    requireValue(consistentVerdicts(stream, recipes), 'Contradictory stream and recipe verdicts');
  }
}

function explainedRows(rows, membership, counts) {
  requireValue(Array.isArray(rows) && rows.length === 6, 'Expected all six pilot explanation rows');
  const statuses = new Map([...membership.keys()].map(id => [id, new Map()]));
  for (const row of rows) {
    shape(row, ['streamId', 'recipeId', 'status']);
    const {streamId, recipeId, status} = row;
    const expected = membership.get(streamId);
    requireValue(expected?.has(recipeId), 'Explanation is outside the pilot scope');
    const scoped = statuses.get(streamId);
    requireValue(!scoped.has(recipeId), 'Duplicate pilot explanation');
    requireValue(typeof status === 'string' && Object.hasOwn(labels, status), 'Invalid pilot verdict status');
    requireValue((status === 'passed') === expected.get(recipeId), 'Explanation differs from approved pass membership');
    scoped.set(recipeId, status);
  }
  checkStreamVerdicts(statuses, counts);
  return [...membership].flatMap(([streamId, recipes]) => [...recipes.keys()].map(recipeId => {
    const status = statuses.get(streamId).get(recipeId);
    return {streamId, recipeId, status, label: labels[status]};
  }));
}

export function readHistoricalExplanations(snapshotBytes, snapshotPin, sidecarBytes, sidecarSha256) {
  requireValue(snapshotPin !== undefined, 'An explicit historical snapshot pin is required');
  requireValue(typeof sidecarSha256 === 'string' && /^[0-9a-f]{64}$/.test(sidecarSha256),
    'An explicit explanation SHA-256 pin is required');
  const snapshot = readHistoricalSnapshot(Buffer.from(snapshotBytes), snapshotPin);
  const bytes = Buffer.from(sidecarBytes);
  requireValue(createHash('sha256').update(bytes).digest('hex') === sidecarSha256, 'Explanation digest mismatch');
  const sidecar = JSON.parse(bytes);
  shape(sidecar, ['schema', 'release', 'snapshot', 'rows']);
  requireValue(sidecar.schema === 'verification-explanations.v1', 'Unsupported explanation schema');
  requireValue(sidecar.release === '1.4.3' && sidecar.release === snapshot.release &&
    sidecar.snapshot === snapshot.recipeSnapshotId, 'Explanation targets a different historical snapshot');
  return {release: snapshot.release, snapshot: snapshot.recipeSnapshotId,
    rows: explainedRows(sidecar.rows, approvedMembership(snapshot), snapshot.valueStreamVerification.counts)};
}

export function renderHistoricalExplanations(snapshotBytes, snapshotPin, sidecarBytes, sidecarSha256) {
  const view = readHistoricalExplanations(snapshotBytes, snapshotPin, sidecarBytes, sidecarSha256);
  return view.rows.map(row => `${row.recipeId ?? row.streamId} — ${row.label}`).join('\n');
}
