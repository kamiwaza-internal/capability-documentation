import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {agentKit} from '../scripts/agent-kit.mjs';
import {zipMembers} from '../scripts/check-release-corpus.mjs';
import {readVerificationSnapshots, verificationKit} from '../scripts/stage-verification-snapshots.mjs';

const hash = data => createHash('sha256').update(data).digest('hex');
const records = readVerificationSnapshots();
const target = records.find(row => row.release === '1.5.0').current;
const archive = record => zipMembers(verificationKit(record, undefined, [], true));
const get = (members, key) => JSON.parse(members.get(key + '.json'));
const plugin = new URL('../../plugins/capability-grounding/', import.meta.url);

test('offline archives bind the canonical skill and preserve approved bytes and checksums', () => {
  const skill = readFileSync(new URL('skills/capability-grounding/SKILL.md', plugin));
  const version = JSON.parse(readFileSync(new URL('.claude-plugin/plugin.json', plugin))).version;
  for (const {current, release} of records) {
    const members = archive(current);
    const manifest = get(members, 'manifest');
    assert.equal(manifest.version, release);
    assert.equal(manifest.snapshot, current.entry.recipeSnapshotId);
    assert.equal(manifest.skill.version, version);
    assert.equal(manifest.skill.sha256, hash(skill));
    assert.deepEqual(members.get('SKILL.md'), skill);
    assert.equal(members.get('CLAUDE.md').toString(), '@AGENTS.md\n');
    assert.match(members.get('AGENTS.md').toString(), /Stay offline/);
    assert.match(members.get('README.md').toString(), /^# Kamiwaza Capability Kit /);
    assert.equal(members.get('verification.json').toString(), current.raw);
    assert.deepEqual(members.get('machine-readable/verification.json'), members.get('verification.json'));
    for (const name of ['results.pdf', 'results.md']) {
      assert.ok(members.has('human-readable/' + name));
      assert.deepEqual(members.get('human-readable/' + name), members.get(name));
    }
    assert.match(get(members, 'limitations').verification, /explicit exclusion/);
    assert.deepEqual(manifest.sources, [{path: 'verification.json', sha256: hash(current.raw)}]);
    const sums = members.get('SHA256SUMS').toString();
    members.delete('SHA256SUMS');
    assert.equal(sums, [...members].map(([path, bytes]) => hash(bytes) + '  ' + path + '\n').join(''));
  }
});

test('ZIP-only retrieval keeps dependencies, exact passes and missing evidence separate', () => {
  const members = archive(target);
  const source = get(members, 'verification');
  const recipes = get(members, 'recipes');
  assert.equal(recipes.length, source.recipeMap.streams.flatMap(stream => stream.recipes).length);
  assert.equal(recipes.filter(row => row.verification).length, source.recipeVerifications.length);
  assert.deepEqual(get(members, 'value-streams').verification, source.valueStreamVerification);
  assert.deepEqual(get(members, 'capabilities')[0].capabilities, source.capabilities);
  const unverified = recipes.filter(row => !row.verification);
  assert.ok(unverified.length > 0);
  assert.ok(unverified.every(row => row.outcome === 'no published pass in this map'));
  assert.match(members.get('SKILL.md').toString(), /A mapping alone cannot establish implementation/);
  const trace = recipes.find(row => row.id === 'Analyst:VS1:agent-trace-ui');
  assert.equal(trace.steps[0].links[0].role, 'uses');
  assert.equal(trace.evidence.checks[0].scenario, 'Analyst:VS1/row-40');
  const tools = get(members, 'integrations').find(row => row.recipe.includes('tool-shed-mcp'));
  assert.equal(tools.classification, 'unknown');
  assert.equal(tools.permissions, null);
  assert.equal(tools.recipeOutcome, 'scoped pass');
  assert.ok(!get(members, 'integrations').some(row => row.title.includes('ExampleERP')));
});

test('a stale recipe revision or digest never supplies a pass or step checks', () => {
  for (const change of [{revision: 0}, {recipeSha256: '0'.repeat(64)}]) {
    const source = JSON.parse(target.raw);
    const verdict = Object.assign(source.recipeVerifications[0], change);
    const members = zipMembers(agentKit([{name: 'verification.json', data: JSON.stringify(source)}],
      {version: source.recipeMap.release}));
    const result = get(members, 'recipes').find(row => row.id === verdict.id);
    assert.equal(result.verification, null);
    assert.equal(result.evidence, null);
    assert.ok(get(members, 'operations').filter(row => row.recipe === verdict.id).every(row => !row.checks.length));
  }
});

test('a version-scoped sales archive preserves prior source versions and withholds invented results', () => {
  const file = {name: 'machine-readable/retained-prior-verification.json',
    data: JSON.stringify({version: '1.0.0', capabilities: [{id: 'sample.read', status: 'failed'}]})};
  const members = zipMembers(agentKit([file], {version: '1.0.1', kind: 'release-work'}));
  assert.equal(get(members, 'capabilities')[0].version, '1.0.0');
  assert.equal(get(members, 'capabilities')[0].capabilities[0].status, 'failed');
  assert.deepEqual(get(members, 'recipes'), []);
  assert.equal(get(members, 'value-streams').verification, null);
  assert.throws(() => agentKit([file, file], {version: '1.0.1'}), /Duplicate/);
});

test('sales discovery uses the included replay verdicts and keeps their own revision', () => {
  const data = name => JSON.parse(readFileSync(new URL('../data/' + name + '.json', import.meta.url)));
  const map = data('release-recipe-map-1.4.1');
  const snapshot = data('publication').releaseStamps.find(row => row.id === '1.4.1-release-replay-r20');
  const files = [
    {name: 'machine-readable/release-recipe-map.json', data: JSON.stringify(map)},
    {name: 'machine-readable/replay.bundle.json', data: JSON.stringify({snapshot})},
  ];
  const members = zipMembers(agentKit(files, {version: map.release, kind: 'release-replay'}));
  const passes = get(members, 'recipes').filter(row => row.verification);
  assert.equal(passes.length, snapshot.recipeVerifications.length);
  assert.ok(passes.every(row => row.verification.snapshotId === snapshot.id));
  assert.deepEqual(get(members, 'value-streams').verification, snapshot.valueStreamVerification);
  files[0].data = JSON.stringify({...map, coreRevision: '0'.repeat(40)});
  assert.throws(() => agentKit(files, {version: map.release}), /Core differ/);
});
