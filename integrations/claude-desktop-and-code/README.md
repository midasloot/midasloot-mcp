# Claude Desktop & Claude Code Integration

Zero-bloat setup to turn Claude Desktop or Claude Code into a **MidasLoot Personal Money-Saving Butler** backed by the read-only Remote MCP server (`https://mcp.midasloot.com/mcp`).

## Option 1 — Claude Code (1-Line CLI)

```bash
claude mcp add --transport http midasloot https://mcp.midasloot.com/mcp
```

Or copy [`.mcp.json`](./.mcp.json) into your project root so Claude Code auto-loads MidasLoot over Streamable HTTP.

## Option 2 — Claude Desktop

### A. Native Remote Connector (Fastest, No Node.js Required)
1. Open **Claude Desktop -> Settings -> Connectors -> Add custom connector**.
2. Name: `MidasLoot`
3. Remote MCP URL: `https://mcp.midasloot.com/mcp`

### B. Local Stdio Bridge (`claude_desktop_config.json`)
Merge [`claude_desktop_config.json`](./claude_desktop_config.json) into:
- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

## Option 3 — Install the Butler Skill

Copy [`SKILL.md`](./SKILL.md) into `~/.claude/skills/midasloot/SKILL.md` (or your Claude Project instructions) to enable the 4-Tier Minimum-Cost Ladder and Dual-Track Anti-Nagging behavior.

## Available MCP Tools
- `do_you_really_need_it` — 4-Tier Minimum-Cost Ladder pre-purchase triage
- `check_deal` — Live first-hand US store price comparison + spotted price check
- `compare_products` — Side-by-side live US price comparison
- `recommend_best` — Budget-capped everyday US recommendations

## Transparency
*As an Amazon Associate I earn from qualifying purchases. MidasLoot is free to use and may earn affiliate commissions at no extra cost to you.*
