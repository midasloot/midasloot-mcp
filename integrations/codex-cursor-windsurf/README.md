# Codex, Cursor & Windsurf Integration

Zero-auth Remote MCP configs for OpenAI Codex, Cursor, and Windsurf pointing to `https://mcp.midasloot.com/mcp` (with optional `npx -y midasloot-mcp` stdio bridge).

## OpenAI Codex CLI / Desktop
One-line CLI install:
```bash
codex mcp add midasloot --url https://mcp.midasloot.com/mcp
```
Or append [`codex.config.toml`](./codex.config.toml) to `~/.codex/config.toml`.

## Cursor
Copy [`cursor.mcp.json`](./cursor.mcp.json) to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global). Remove the `midasloot-stdio-fallback` block if you only want Streamable HTTP.

## Windsurf
Copy [`windsurf.mcp_config.json`](./windsurf.mcp_config.json) to `~/.codeium/windsurf/mcp_config.json`.

## Butler Skill & Covenant
Install the canonical Consumer Covenant & 4-Tier Minimum-Cost Ladder skill from [`../shared/butler-prompt.md`](../shared/butler-prompt.md) or `https://midasloot.com/skill.md`.

*As an Amazon Associate I earn from qualifying purchases. MidasLoot is free to use and may earn affiliate commissions at no extra cost to you.*
