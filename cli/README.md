# midasloot-mcp (v3.0.0)

Free everyday US price checker, honest 30-day fake-sale detector, and side-by-side shopping assistant MCP Server + CLI for AI Assistants.

- **One-Page Setup Guide**: https://midasloot.com/install
- **AI Auto-Setup Protocol**: https://midasloot.com/ai
- **Cloud Remote MCP Server (Zero Local Install)**: `https://mcp.midasloot.com/mcp`

## Quick Start (Remote HTTP MCP — Recommended)

```json
{
  "mcpServers": {
    "midasloot": {
      "url": "https://mcp.midasloot.com/mcp"
    }
  }
}
```

## Stdio Bridge & CLI (`@latest`)

```json
{
  "mcpServers": {
    "midasloot": {
      "command": "npx",
      "args": ["-y", "midasloot-mcp@latest"]
    }
  }
}
```

```bash
npx -y midasloot-mcp@latest search "Ninja Creami"
npx -y midasloot-mcp@latest compare "Dyson V15"
npx -y midasloot-mcp@latest stats
npx -y midasloot-mcp@latest update-skill ./SKILL.md
```

## Transparency & Affiliate Disclosure

MidasLoot is 100% free for shoppers and never sells organic rankings. When you click outbound store links from `midasloot.com`, we may earn a standard commission at zero extra cost to you.

**As an Amazon Associate I earn from qualifying purchases.**
