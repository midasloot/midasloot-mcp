# Next.js & Vercel AI SDK Integration

Drop-in starter wiring `experimental_createMCPClient` from the Vercel AI SDK to MidasLoot's zero-auth Remote MCP server (`https://mcp.midasloot.com/mcp`) over Streamable HTTP.

## Quickstart

```bash
npm install ai @ai-sdk/openai @modelcontextprotocol/sdk
```

1. Copy [`mcp-client.ts`](./mcp-client.ts) and [`route.ts`](./route.ts) into `app/api/chat/`.
2. Set `OPENAI_API_KEY` in your hosting environment (no MidasLoot API key needed).
3. Stream shopping queries from any `useChat()` UI — MidasLoot automatically exposes `do_you_really_need_it`, `check_deal`, `compare_products`, and `recommend_best`.

*As an Amazon Associate I earn from qualifying purchases. MidasLoot is free to use and may earn affiliate commissions at no extra cost to you.*
