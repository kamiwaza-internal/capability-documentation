import {readFileSync} from 'node:fs';
import {assertPublicOutputSafe} from './public-output-privacy.mjs';

const guides = JSON.parse(readFileSync(new URL('../data/replay-guides.json', import.meta.url)));
assertPublicOutputSafe(JSON.stringify(guides));

function guideText(recipe, guide, proof, filename) {
  const {scope, limits} = recipe.releaseVerification;
  return [
    '# ' + recipe.title, '',
    '## How to repeat this check', '',
    'These are manual instructions for a disposable test environment. The approved results below describe the original verification.', '',
    '1. You’ll need ' + guide.setup[0].toLowerCase() + guide.setup.slice(1),
    '2. ' + guide.action,
    '3. ' + guide.check,
    '4. ' + guide.cleanup, '',
    '## Approved result', '', scope, '',
    ...limits.map(limit => '- ' + limit),
    ...proof.checks.map(row => '- `' + row.scenario + '` — ' + row.passedChecks + (row.passedChecks === 1 ? ' passed check' : ' passed checks')),
    '', '[Read the approved check record](' + filename + ')', '',
  ].join('\n');
}

export function replayFiles(entry) {
  const records = new Map();
  const recipes = new Map(entry.recipes.map(recipe => [recipe.id, recipe]));
  const files = [];
  const index = [
    '# Replay Kamiwaza ' + entry.release, '',
    'Use the release build and a disposable environment with the required permissions. Use synthetic data and remove only resources you create.',
    'These guides explain how to repeat the scenarios. The JSON files preserve the approved check counts, source, dates and attempt fingerprints. The public snapshot omits raw logs and screenshots.', '',
    'Snapshot `' + entry.recipeSnapshotId + '`', '',
  ];
  for (const [position, proof] of entry.recipeEvidence.entries()) {
    const recipe = recipes.get(proof.id);
    const guide = guides[proof.id];
    const name = 'recipe-' + String(position + 1).padStart(3, '0');
    const record = {
      release: entry.release, snapshot: entry.recipeSnapshotId, coreRevision: entry.recipeCoreRevision,
      releaseIdentitySha256: entry.releaseIdentitySha256, title: recipe.title,
      verification: recipe.releaseVerification, proof,
    };
    files.push({name: 'replay/' + name + '.json', data: JSON.stringify(record, null, 2) + '\n'});
    const link = '[' + recipe.title + '](' + name;
    const matched = guide?.definitions.includes(recipe.releaseVerification.recipeSha256);
    records.set(proof.id, {proof, recipe, number: name.split('-')[1], guide: matched ? guide : null});
    if (matched) {
      files.push({name: 'replay/' + name + '.md', data: guideText(recipe, guide, proof, name + '.json')});
      index.push('- ' + link + '.md) · [Check record](' + name + '.json)');
    } else {
      index.push('- ' + link + '.json) · Guide unavailable for this revision');
    }
  }
  return {records, replay: [{name: 'replay/README.md', data: index.join('\n') + '\n'}, ...files]};
}
