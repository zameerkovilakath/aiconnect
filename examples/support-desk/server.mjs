// Serves the Northstar Workspace help-centre page and its read-only MCP knowledge-base tool.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { HELP_TOOLS, SEARCH_HELP_ARTICLES, searchHelpArticles } from './knowledge-base.mjs';
import { prepareMcp } from './cors.mjs';

const PORT = Number(process.env.PORT ?? 7108);
// The demo exposes only public sample articles and has no credentials or write tools.
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? '*';

function createHelpServer() {
  const server = new Server(
    { name: 'northstar-help-centre', version: '1.0.0' },
    { capabilities: { tools: {} } },
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: HELP_TOOLS }));

  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    if (params.name !== SEARCH_HELP_ARTICLES) {
      return {
        isError: true,
        content: [{ type: 'text', text: `Unknown tool: ${params.name}` }],
      };
    }

    const result = searchHelpArticles(params.arguments ?? {});
    return {
      isError: 'error' in result,
      content: [{ type: 'text', text: JSON.stringify(result) }],
    };
  });

  return server;
}

async function handleMcp(request, response) {
  if (prepareMcp(request, response, ALLOWED_ORIGIN)) {
    return;
  }

  const server = createHelpServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });

  response.on('close', () => {
    void transport.close();
    void server.close();
  });

  await server.connect(transport);
  await transport.handleRequest(request, response);
}

async function handlePage(response) {
  const page = await readFile(new URL('./index.html', import.meta.url));
  response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  response.end(page);
}

createServer((request, response) => {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost');


  if (pathname === '/aiconnect/callback' && request.method === 'GET') {
    // A separate, minimal OAuth return page: finish the OpenRouter handoff without
    // reloading the full help-centre UI in the sign-in popup.
    response.writeHead(200, {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex',
    });
    response.end(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="robots" content="noindex">
  <title>Finishing sign in</title>
  <script src="https://cdn.jsdelivr.net/npm/@tensorpass/aiconnect-elements@0.1/dist/aiconnect-callback.js" defer></script>
</head>
<body><p>You can close this window if it stays open.</p></body>
</html>`);
    return;
  }

  if (pathname === '/healthz' && request.method === 'GET') {
    response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify({ ok: true, service: 'northstar-help-centre' }));
    return;
  }

  // Handle OPTIONS as well as POST so browser preflight requests reach the CORS helper.
  if (pathname === '/api/mcp') {
    void handleMcp(request, response).catch((error) => {
      console.error('MCP request failed:', error);
      if (!response.headersSent) {
        response.writeHead(500, { 'content-type': 'application/json; charset=utf-8' });
      }
      if (!response.writableEnded) {
        response.end(JSON.stringify({ error: 'The help-centre tool could not complete the request.' }));
      }
    });
    return;
  }

  if (pathname === '/' && request.method === 'GET') {
    void handlePage(response).catch((error) => {
      console.error('Could not serve the help-centre page:', error);
      if (!response.headersSent) response.writeHead(500);
      if (!response.writableEnded) response.end('Could not load the help centre.');
    });
    return;
  }

  response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
  response.end('Not found');
}).listen(PORT, () => {
  console.log(`Northstar Help Centre running at http://localhost:${PORT}`);
});
