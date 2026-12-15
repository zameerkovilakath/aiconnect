# Northstar Help Centre — AI Connect demo

A fictional customer-support portal with an AI assistant powered by **TensorPass AI Connect**.

The assistant searches a small, public sample knowledge base through an MCP tool named `search_help_articles`. It can answer common questions about account access, billing, subscriptions, security, privacy and integrations.

## Try the project

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/zameerkovilakath/aiconnect/tree/demo/support-desk-ai-assistant?configPath=examples%2Fsupport-desk&file=index.html)

In StackBlitz, wait for the project to install and start. Open the preview in its own browser tab before connecting AI Wallet; the wallet extension may not be available inside an embedded preview.

## Run locally

Requires Node.js and npm.

```bash
npm install
npm start
```

Open http://localhost:7108.

Run the knowledge-base checks with `npm test`.

## Troubleshooting

- **The chat asks you to connect:** open the preview in its own browser tab, then connect an AI account with AI Wallet or use the sign-in option shown in the chat.
- **The chat is still waiting:** check the StackBlitz terminal for `Northstar Help Centre running at http://localhost:7108`. If it is not running, start the project with `npm start`.
- **Check the server:** open the preview's own URL with `/healthz` at the end. It should return JSON with `"ok": true`.
- **The tool cannot be reached:** keep the page and `/api/mcp` on the same preview origin, and open the preview outside the editor frame. The sample MCP endpoint allows cross-origin requests because it exposes only public sample articles and has no credentials or write tools.

## How it works

1. The page loads `@tensorpass/aiconnect-elements` from jsDelivr and renders `<aiconnect-chat>`.
2. AI Connect connects the visitor's AI account through AI Wallet (or another available sign-in option).
3. The chat calls the site's MCP endpoint at `/api/mcp`.
4. The MCP server exposes the read-only `search_help_articles` tool.
5. The tool searches `knowledge-base.mjs` and returns matching sample articles for the visitor's AI to explain.

## Try asking

- “I cannot sign in to my account.”
- “Where can I download an invoice?”
- “How do I cancel a subscription?”
- “How can I protect my account?”

## Demo boundaries

Northstar Workspace is fictional. The project has no customer database, account access, payment processing, ticket system or real support contact. The assistant is instructed to use only the sample articles and not to request sensitive information. Do not enter personal or confidential information.

This project is an AI-assisted demonstration. See the repository's AI Connect documentation for the SDK and Web Components API.
