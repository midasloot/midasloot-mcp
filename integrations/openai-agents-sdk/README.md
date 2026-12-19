# OpenAI Agents SDK (TypeScript & Python) Integration

Connects the official OpenAI Agents SDK directly to MidasLoot's zero-auth Remote MCP server (`https://mcp.midasloot.com/mcp`) via `MCPServerStreamableHttp`.

## TypeScript Quickstart

```bash
npm install @openai/agents
OPENAI_API_KEY="your-openai-key" npx tsx agent.ts "Sony WH-1000XM5 lowest US price"
```

## Python Quickstart

```bash
pip install openai-agents
OPENAI_API_KEY="your-openai-key" python agent.py "Sony WH-1000XM5 lowest US price"
```

## Files
- [`agent.ts`](./agent.ts) — TypeScript `MCPServerStreamableHttp` starter with embedded Consumer Covenant & 4-Tier Ladder
- [`agent.py`](./agent.py) — Python `MCPServerStreamableHttp` starter
- [`mcp-config.json`](./mcp-config.json) — Declarative server manifest (Streamable HTTP + `npx -y midasloot-mcp` stdio fallback)

## Exposed MCP Tools
`do_you_really_need_it`, `check_deal`, `compare_products`, `recommend_best`

*As an Amazon Associate I earn from qualifying purchases. MidasLoot is free to use and may earn affiliate commissions at no extra cost to you.*
