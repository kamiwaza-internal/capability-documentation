import {McpServer} from '@modelcontextprotocol/server';
import {StdioServerTransport} from '@modelcontextprotocol/server/stdio';
import {z} from 'zod';
import {bundledSnapshot, liveSnapshot, lookup, releasePattern} from './snapshots.mjs';

const server = new McpServer({name: 'kamiwaza-capabilities', version: '0.1.0'});
const load = process.argv.includes('--bundled') ? bundledSnapshot : liveSnapshot;
server.registerTool('lookup_value_streams', {
  description: 'Read published Kamiwaza value streams, recipe verdicts and reviewed capability relationships for a release. Empty results mean no matching mapping is published.',
  inputSchema: z.object({
    release: z.string().regex(releasePattern).optional().describe('Release such as 1.4.1. Defaults to the latest published map.'),
    valueStreamId: z.string().min(1).max(120).optional().describe('Exact parent value-stream ID, such as Operator:VS1.'),
  }),
  annotations: {readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true},
}, async args => {
  try {
    const result = await lookup(args, load);
    return {structuredContent: result, content: [{type: 'text', text: JSON.stringify(result)}]};
  } catch {
    return {isError: true, content: [{type: 'text', text: 'Could not read an approved value-stream snapshot for the requested release.'}]};
  }
});
await server.connect(new StdioServerTransport());
