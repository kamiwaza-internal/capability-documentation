import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {readHistoricalExplanations, renderHistoricalExplanations} from '../scripts/read-historical-explanations.mjs';

const snapshotId = 'postgres-7627a4536bfdcd918b559983';
const snapshotPin = {snapshotId, sha256: '534a5763f527cad9646bf3b59b3bbe9171955da0a31b5f0042179eefe2099587'};
const snapshotBytes = readFileSync(new URL('../data/verification-snapshots/1.4.3/' + snapshotId + '.json', import.meta.url));
const sysadmin = 'SysAdmin:Manage-Users-and-Access-Control';
const operator = 'Operator:VS4';
const recipes = [
  [sysadmin, 'local-user-administration-sdk'], [sysadmin, 'personal-access-token-lifecycle-sdk'],
  [sysadmin, 'session-revocation-sdk'], [operator, 'rebac-decisions-sdk'],
];
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const bytes = value => Buffer.from(JSON.stringify(value));

function fixture() {
  return {schema: 'verification-explanations.v1', release: '1.4.3', snapshot: snapshotId, rows: [
    ...[sysadmin, operator].map(streamId => ({streamId, recipeId: null, status: 'passed'})),
    ...recipes.map(([streamId, name]) => ({streamId, recipeId: streamId + ':' + name, status: 'passed'})),
  ]};
}

function read(sidecar, historicalBytes = snapshotBytes, pin = snapshotPin) {
  const data = bytes(sidecar);
  return readHistoricalExplanations(historicalBytes, pin, data, sha(data));
}

test('reads and renders six pilot verdicts from the pinned historical snapshot', () => {
  const sidecar = fixture();
  const view = read(sidecar);
  assert.equal(view.snapshot, snapshotId);
  assert.equal(view.release, '1.4.3');
  assert.deepEqual(view.rows.map(row => row.status), Array(6).fill('passed'));
  assert.deepEqual(read({...sidecar, rows: [...sidecar.rows].reverse()}), view);
  const data = bytes(sidecar);
  const rendered = renderHistoricalExplanations(snapshotBytes, snapshotPin, data, sha(data));
  assert.equal(rendered.split('\n').length, 6);
  assert.match(rendered, /^SysAdmin:Manage-Users-and-Access-Control — All required checks passed in one attempt\./);
});

test('requires both independent pins and rejects altered bytes or stale identities', () => {
  const data = bytes(fixture());
  assert.throws(() => readHistoricalExplanations(snapshotBytes, undefined, data, sha(data)), /snapshot pin/);
  assert.throws(() => readHistoricalExplanations(snapshotBytes, snapshotPin, data), /SHA-256 pin/);
  assert.throws(() => readHistoricalExplanations(snapshotBytes, snapshotPin, Buffer.concat([data, Buffer.from(' ')]), sha(data)),
    /Explanation digest mismatch/);
  assert.throws(() => read(fixture(), Buffer.concat([snapshotBytes, Buffer.from(' ')])), /snapshot bytes differ/);
  assert.throws(() => read(fixture(), snapshotBytes, {...snapshotPin, snapshotId: 'postgres-' + 'a'.repeat(24)}),
    /snapshot identity mismatch/);
  assert.throws(() => read({...fixture(), snapshot: 'postgres-' + 'a'.repeat(24)}), /different historical snapshot/);
  assert.throws(() => read({...fixture(), release: '1.4.2'}), /different historical snapshot/);
});

test('requires the exact pilot recipe inventory and every row exactly once', () => {
  const input = fixture();
  const incomplete = {...input, rows: input.rows.slice(0, -1)};
  assert.throws(() => read(incomplete), /all six/);
  const repeated = {...input, rows: [...incomplete.rows, input.rows[0]]};
  assert.throws(() => read(repeated), /Duplicate pilot explanation/);
  for (const override of [{streamId: 'Operator:VS3'}, {recipeId: ''}, {recipeId: 0},
    {recipeId: operator + ':rebac-decisions-sdk'}, {recipeId: sysadmin + ':unapproved'}]) {
    const rows = input.rows.map((row, index) => index === 2 ? {...row, ...override} : row);
    assert.throws(() => read({...input, rows}), /outside the pilot scope/);
  }
});

test('a separately pinned snapshot with a changed pilot inventory is held', () => {
  const historical = JSON.parse(snapshotBytes);
  const stream = historical.recipeMap.streams.find(row => row.id === operator);
  const previous = stream.recipes[0].id;
  const replacement = operator + ':unapproved';
  stream.recipes[0].id = replacement;
  historical.recipeVerifications.find(row => row.id === previous).id = replacement;
  const rewritten = bytes(historical);
  assert.throws(() => read(fixture(), rewritten, {...snapshotPin, sha256: sha(rewritten)}),
    /exactly the pilot recipes/);
});

test('rejects arbitrary explanation text, private metadata and unrecognized statuses', () => {
  const input = fixture();
  assert.throws(() => read({...input, details: 'private metadata'}), /Unexpected or missing fields/);
  assert.throws(() => read({...input, schema: 'verification-explanations.v2'}), /Unsupported explanation schema/);
  for (const extra of [{reason: 'private reason'}, {attempt_index: 1}, {token: 'private token'}, {receipt: {}}]) {
    const rows = [{...input.rows[0], ...extra}, ...input.rows.slice(1)];
    assert.throws(() => read({...input, rows}), /Unexpected or missing fields/);
  }
  for (const status of ['Passed', 'undefined', 'constructor', 'Private free text', null, {}]) {
    const rows = [{...input.rows[0], status}, ...input.rows.slice(1)];
    assert.throws(() => read({...input, rows}), /Invalid pilot verdict status/);
  }
});

test('validates pass membership in both directions and renders all supported labels', () => {
  const input = fixture();
  const rows = input.rows.map(row => row.streamId === sysadmin ? {...row, status: 'failed'} : row);
  assert.throws(() => read({...input, rows}), /approved pass membership/);
  const historical = JSON.parse(snapshotBytes);
  historical.recipeVerifications = historical.recipeVerifications.filter(row => !row.id.startsWith(sysadmin + ':'));
  const summary = historical.valueStreamVerification;
  summary.passed = summary.passed.filter(row => row.id !== sysadmin);
  summary.counts.passed -= 1;
  summary.counts.failed += 1;
  const data = bytes(historical);
  const pin = {...snapshotPin, sha256: sha(data)};
  assert.throws(() => read(input, data, pin), /approved pass membership/);
  const labels = read({...input, rows: rows.map((row, index) => index === 2 ? {...row, status: 'incomplete'}
    : index === 3 ? {...row, status: 'not_run'} : row)}, data, pin);
  assert.deepEqual(labels.rows.slice(0, 4).map(row => row.label), [
    'A required check failed in the decisive attempt.',
    'Observed results left required checks or their mapping incomplete.',
    'No results matched the required checks.',
    'A required check failed in the decisive attempt.',
  ]);
});
