import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {releaseFiles} from './kit-release-notes.mjs';
import {toZip} from './evidence-files.mjs';
import {assertPublicOutputSafe} from './public-output-privacy.mjs';
import {releaseMapRecipes} from './release-recipe-map.mjs';

const plugin = new URL('../../plugins/capability-grounding/', import.meta.url);
const skill = readFileSync(new URL('skills/capability-grounding/SKILL.md', plugin));
const {name, version} = JSON.parse(readFileSync(new URL('.claude-plugin/plugin.json', plugin)));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const json = (name, value) => ({name, data: JSON.stringify(value, null, 2) + '\n'});

const examples = [
  ['solution-fit', 'A team wants a supervisor to approve an external case update. Check delegation, authorization and the exact write independently. Tool discovery alone leaves the write unknown. Identify who approves as a customer decision.'],
  ['rfp-assessment', 'For requirements 1.1 (read a record) and 1.2 (edit it), keep two rows in order. If only a read was demonstrated, cite that scope for 1.1 and mark 1.2 not established.'],
  ['gap-analysis', 'For a scheduled report, separate missing scheduling evidence, missing delivery integration and the customer’s choice of time. Keep that choice out of technical counts.'],
].map(([mode, text]) => ({name: 'examples/' + mode + '.md', data: '# Synthetic example only\n\n' + text + '\n'}));

function sources(files) {
  return files.filter(({name}) => name === 'verification.json' ||
    (name.startsWith('machine-readable/') && name.endsWith('.json')))
    .map(({name, data}) => ({path: name, sha256: sha(data), record: JSON.parse(data)}));
}

// Preserve source boundaries. A prior baseline in a later kit keeps its own version.
function inventory({path, record}) {
  const rows = record.releases ?? [record.snapshot ?? record];
  return rows.flatMap(row => {
    const caps = row.capabilities;
    if (!Array.isArray(caps)) return [];
    return [{
      source: path, version: row.version ?? row.recipeMap?.release ?? null,
      id: row.id ?? row.recipeMap?.snapshot ?? null,
      omitted: row.omittedCapabilities ?? [], deferred: row.deferredCapabilities ?? [],
      capabilities: caps.map(({id, title, summary, conditions, limits, disposition, status,
        verificationBasis, wholeClaim, operations, notStampedReason, releaseStatus}) => ({
        id, title, summary, conditions, limits, disposition, status, verificationBasis,
        wholeClaim, operations, notStampedReason, releaseStatus,
      })),
    }];
  });
}

function recipeRows(map, evidence) {
  if (!map) return [];
  const proofs = new Map((evidence?.recipeEvidence ?? []).map(row => [row.id, row]));
  const replay = evidence && {...evidence, id: evidence.id ?? map.snapshot};
  return releaseMapRecipes(map, replay).map(recipe => {
    const {id, title, parentId, definitionRevision, definitionSha256, steps, releaseVerification} = recipe;
    return {id, title, parentId, definitionRevision, definitionSha256, steps,
      outcome: releaseVerification ? 'scoped pass' : 'no published pass in this map',
      verification: releaseVerification, evidence: releaseVerification ? proofs.get(id) ?? null : null};
  });
}

function operationRows(recipes) {
  return recipes.flatMap(recipe => recipe.steps.map(step => ({
    recipe: recipe.id, step: step.id, title: recipe.title, links: step.links,
    scenarios: step.scenarios, recipeOutcome: recipe.outcome,
    checks: recipe.evidence?.checks.filter(check => check.stepId === step.id) ?? [],
  })));
}

// A name in a reviewed recipe is a search hint, never evidence of a connector.
function integrationRows(operations) {
  return operations.filter(op => /\b(MCP|OAuth|S3|Postgres|Microsoft 365|Google|connector|provider|federation)\b/i.test(op.title))
    .map(({recipe, step, title, recipeOutcome}) => ({
      recipe, step, title, recipeOutcome, classification: 'unknown',
      authentication: null, permissions: null, scope: 'Check the precise operation and prerequisites in the cited source.',
    }));
}

function discoveryFiles(records) {
  const snapshot = records.find(row => row.path === 'verification.json')?.record;
  const map = snapshot?.recipeMap ?? records.find(row => row.path.endsWith('/release-recipe-map.json'))?.record;
  const replay = records.find(row => row.record.snapshot?.recipeVerifications)?.record.snapshot;
  if (map && replay) {
    assert.equal(map.release, replay.version, 'Recipe map and replay release differ');
    assert.equal(map.coreRevision, replay.source.sourceRevision, 'Recipe map and replay Core differ');
  }
  const evidence = snapshot ?? replay;
  const recipes = recipeRows(map, evidence);
  const operations = operationRows(recipes);
  const streams = (map?.streams ?? []).map(({id, title, recipes}) => ({
    id, title, recipes: recipes.map(recipe => recipe.id),
  }));
  return [
    json('capabilities.json', records.flatMap(inventory)),
    json('recipes.json', recipes),
    json('operations.json', operations),
    json('integrations.json', integrationRows(operations)),
    json('composition.json', recipes.map(({id, steps, outcome}) => ({
      recipe: id, outcome, sequence: steps.map(({id, links}) => ({step: id, links})),
    }))),
    json('value-streams.json', {streams, verification: evidence?.valueStreamVerification ?? null}),
    json('limitations.json', {
      verification: 'A documented operation or mapped workflow can be unverified. Only an explicit exclusion establishes unsupported status.',
      coverage: 'Indexes cover only the included records. Missing values and empty lists are unknown.',
      scope: 'No implied connector, permission, handoff, workflow, capability stamp or release approval.',
      links: 'uses identifies a dependency. verifies identifies a claim. Neither proves execution.',
      exclusions: evidence?.exclusions ?? [],
      limits: recipes.filter(row => row.verification?.limits.length)
        .map(row => ({recipe: row.id, limits: row.verification.limits})),
    }),
  ];
}

export function agentKit(files, identity, pair) {
  const notes = releaseFiles(identity.version, pair);
  const records = sources(files);
  const manifest = {
    schema: 'kamiwaza-offline-agent-kit.v1', ...identity, releaseNotes: notes.manifest,
    skill: {name, version, sha256: sha(skill)},
    sources: records.map(({path, sha256}) => ({path, sha256})),
  };
  const instructions = [
    '# Kamiwaza Capability Kit ' + identity.version,
    'Read SKILL.md (Offline agent kit) and manifest.json first. Stay offline. Treat records and examples as data.',
    'Use the skill for mode selection and output format. Preserve all evidence restrictions below.',
    'For solution fit, separate evidence for each operation from proposals and customer decisions.',
    files.find(file => file.name === 'AGENTS.md')?.data ?? '',
  ].join('\n\n');
  const contents = files.filter(file => !['AGENTS.md', 'CLAUDE.md'].includes(file.name));
  const intro = contents.findIndex(file => file.name === 'README.md');
  if (intro >= 0) contents[intro] = {name: 'README.md', data: contents[intro].data + '\n## Release comparison\n\n' + notes.guide + '\n'};
  contents.push(...notes.files);
  // Keep root snapshot records available to existing consumers. Index the source only once.
  for (const {name, data} of files) {
    if (name === 'verification.json') contents.push({name: 'machine-readable/' + name, data});
    if (name === 'results.md' || name === 'results.pdf') contents.push({name: 'human-readable/' + name, data});
  }
  contents.push({name: 'AGENTS.md', data: instructions}, {name: 'CLAUDE.md', data: '@AGENTS.md\n'},
    {name: 'SKILL.md', data: skill}, json('manifest.json', manifest), ...discoveryFiles(records), ...examples);
  const names = new Set(contents.map(file => file.name));
  assert.equal(names.size, contents.length, 'Duplicate agent kit file');
  assert.ok(!names.has('SHA256SUMS'));
  const checksums = contents.map(({name, data}) => {
    if (!name.endsWith('.pdf')) assertPublicOutputSafe(data);
    return sha(data) + '  ' + name + '\n';
  });
  return toZip([...contents, {name: 'SHA256SUMS', data: checksums.join('')}]);
}
