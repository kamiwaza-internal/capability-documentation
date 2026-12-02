import assert from 'node:assert/strict';
import {test} from 'node:test';
import {fileURLToPath} from 'node:url';
import {Client} from '@modelcontextprotocol/client';
import {StdioClientTransport} from '@modelcontextprotocol/client/stdio';
import {bundledSnapshot, liveSnapshot, lookup, site} from './snapshots.mjs';

test('a real MCP client discovers the tool and reads the published 1.4.1 map', async () => {
  const client = new Client({name: 'capabilities-test', version: '1.0.0'});
  const transport = new StdioClientTransport({
    command: process.execPath, args: [fileURLToPath(new URL('./server.mjs', import.meta.url)), '--bundled'],
  });
  try {
    await client.connect(transport);
    const {tools} = await client.listTools();
    assert.equal(tools[0].name, 'lookup_value_streams');
    assert.equal(tools[0].annotations.readOnlyHint, true);
    const args = {release: '1.4.1', valueStreamId: 'Operator:VS1'};
    const result = await client.callTool({name: tools[0].name, arguments: args});
    assert.equal(result.isError, undefined);
    const {schema, release, counts, valueStreams, sources} = result.structuredContent;
    assert.equal(schema, 'kamiwaza.value-stream-lookup.v1');
    assert.equal(release, '1.4.1');
    assert.equal(counts.parents, 46);
    assert.deepEqual(valueStreams.map(row => row.id), ['Operator:VS1']);
    assert.ok(valueStreams[0].recipes.some(row => row.steps.some(step => step.links.length)));
    assert.match(sources.snapshot, /\/release-stamps\/.*\/bundle\.json$/);
    const all = await client.callTool({name: tools[0].name, arguments: {release: '1.4.1'}});
    const recipes = all.structuredContent.valueStreams.flatMap(stream => stream.recipes);
    const {data} = await bundledSnapshot('1.4.1');
    const expected = new Map(data.recipeVerifications.map(({id, scope, limits}) => [id, {scope, limits}]));
    assert.ok(expected.size > 0 && recipes.some(recipe => recipe.succeeded));
    for (const recipe of recipes) {
      assert.equal(recipe.succeeded, expected.has(recipe.id));
      assert.deepEqual(recipe.verification, expected.get(recipe.id) ?? null);
    }
    const missing = await client.callTool({name: tools[0].name, arguments: {release: '9.9.9'}});
    assert.equal(missing.isError, true);
  } finally {
    await client.close();
  }
});

test('live lookup revalidates the site pointer on every call and rejects the wrong release', async () => {
  const fixture = await bundledSnapshot('1.4.1');
  let calls = 0;
  const load = release => liveSnapshot(release, async (url, options) => {
    assert.equal(url, site + '/verification/value-streams/1.4.1/current.json');
    assert.equal(options.redirect, 'error');
    assert.equal(options.cache, 'no-cache');
    const data = {...fixture.data, publishedAt: `2026-11-${20 + calls++}T00:00:00Z`};
    return {ok: true, json: async () => data};
  });
  const requested = {release: '1.4.1'};
  const first = await lookup(requested, load);
  const second = await lookup(requested, load);
  assert.notEqual(first.publishedAt, second.publishedAt);
  await assert.rejects(lookup({release: '1.4.2'}, async () => fixture), /different release/);
});
