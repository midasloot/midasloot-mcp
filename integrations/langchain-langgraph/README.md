# LangChain & LangGraph Integration (`langchain-mcp-adapters`)

Drop-in Python and TypeScript starters connecting LangGraph agents to MidasLoot's live US price engine and Personal Money-Saving Butler tools (`https://mcp.midasloot.com/mcp`).

## Python Quickstart

```bash
pip install langchain-mcp-adapters langgraph langchain-openai
OPENAI_API_KEY="your-openai-key" python agent.py "Dyson V15 Detect vs Shark Stratos"
```

## TypeScript Quickstart

```bash
npm install @langchain/mcp-adapters @langchain/langgraph @langchain/openai
OPENAI_API_KEY="your-openai-key" npx tsx agent.ts "Best air fryer under $150"
```

## Files
- [`mcp-servers.json`](./mcp-servers.json) — `MultiServerMCPClient` Streamable HTTP config
- [`agent.py`](./agent.py) — Python LangGraph ReAct agent starter
- [`agent.ts`](./agent.ts) — TypeScript LangGraph ReAct agent starter

## Tools Auto-Loaded from MidasLoot MCP
- `do_you_really_need_it`
- `check_deal`
- `compare_products`
- `recommend_best`

*As an Amazon Associate I earn from qualifying purchases. MidasLoot is free to use and may earn affiliate commissions at no extra cost to you.*
