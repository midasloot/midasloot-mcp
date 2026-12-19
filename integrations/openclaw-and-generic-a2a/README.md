# OpenClaw & Generic Google A2A (`agent-card.json`) Integration

Zero-dependency integration for **OpenClaw** personal agents and any **Google A2A (Agent-to-Agent)** or custom HTTP/JSON-RPC agent that discovers capabilities dynamically via `https://midasloot.com/.well-known/agent-card.json`.

## OpenClaw Setup

1. Merge [`openclaw.mcp.json`](./openclaw.mcp.json) into your OpenClaw MCP configuration (or run `curl -fsSL https://midasloot.com/install.sh | sh` on macOS/Linux).
2. OpenClaw automatically loads the Remote MCP server (`https://mcp.midasloot.com/mcp`) and the standalone dual-engine skill (`https://midasloot.com/skill.md`).

## Generic A2A Discovery Client

Use [`a2a-discovery-client.ts`](./a2a-discovery-client.ts) in any Node.js 22+, Deno, Bun, or Cloudflare Worker runtime:
1. Fetches `https://midasloot.com/.well-known/agent-card.json`
2. Cryptographically/structurally verifies the 4-commitment **MidasLoot Consumer Covenant** (`free_forever`, `lowest_cost_first`, `zero_merchant_ads`, `collective_buyer_power`) before trusting the endpoint
3. Resolves the MCP binding (`https://mcp.midasloot.com/mcp`) and invokes `do_you_really_need_it`, `check_deal`, `compare_products`, or `recommend_best`

## Files
- [`openclaw.mcp.json`](./openclaw.mcp.json) — OpenClaw MCP + Skill manifest
- [`a2a-discovery-client.ts`](./a2a-discovery-client.ts) — Zero-dependency A2A discovery + Covenant verifier + MCP JSON-RPC caller
- [`agent-card.reference.json`](./agent-card.reference.json) — Offline schema snapshot of `/.well-known/agent-card.json`

*As an Amazon Associate I earn from qualifying purchases. MidasLoot is free to use and may earn affiliate commissions at no extra cost to you.*
