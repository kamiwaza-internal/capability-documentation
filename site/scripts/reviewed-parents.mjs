import {readdirSync, readFileSync} from 'node:fs';
import {requireValue} from './local-stamps.mjs';

// Only the reviewed IDs are needed in the browser. Kajiya supplies the selected
// definition as data in this directory alongside the pinned validator.
const directory = new URL('../../verification/release-mappings/', import.meta.url);
const parents = {};
for (const name of readdirSync(directory)) {
  if (!/^\d+\.\d+\.\d+\.json$/.test(name)) continue;
  const definition = JSON.parse(readFileSync(new URL(name, directory)));
  requireValue(definition.schema === 'release-recipe-definition.v1' &&
    name === definition.release + '.json', 'Invalid reviewed release mapping');
  const assignments = definition.streams.flatMap(stream =>
    stream.recipes.map(recipe => [recipe.id, stream.id]));
  requireValue(new Map(assignments).size === assignments.length, 'Duplicate reviewed recipe ID');
  parents[definition.release] = assignments;
}
export default parents;
