# CrewAI Personal Savings Butler Blueprint

Connects a CrewAI agent directly to MidasLoot's Streamable HTTP MCP server (`https://mcp.midasloot.com/mcp`) using `MCPServerAdapter`, pre-loaded with the MidasLoot Consumer Covenant and 4-Tier Minimum-Cost Ladder.

## Quickstart

```bash
pip install crewai "crewai-tools[mcp]"
OPENAI_API_KEY="your-openai-key" python crew.py "Check lowest US price for Breville BES870XL"
```

## Files
- [`agents.yaml`](./agents.yaml) — YAML agent blueprint for CrewAI project templates
- [`tasks.yaml`](./tasks.yaml) — YAML task template enforcing Track A (mindful triage) & Track B (zero-lecture direct price check)
- [`crew.py`](./crew.py) — Standalone executable Python crew using `MCPServerAdapter`

## Exposed MCP Tools
`do_you_really_need_it`, `check_deal`, `compare_products`, `recommend_best`

*As an Amazon Associate I earn from qualifying purchases. MidasLoot is free to use and may earn affiliate commissions at no extra cost to you.*
