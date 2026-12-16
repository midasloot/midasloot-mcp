# midasloot-mcp (v3.0.2)

Free everyday US price checker, mindful *"Do You Really Need It?"* pre-purchase advisor, and side-by-side shopping assistant MCP Server + CLI for Codex, Claude, Cursor, Windsurf & any AI Assistant.

- **One-Page Setup Guide**: https://midasloot.com/install
- **AI Auto-Setup Protocol**: https://midasloot.com/ai
- **Cloud Remote MCP Server (Zero Local Install)**: `https://mcp.midasloot.com/mcp`

## 1-Line CLI Setup (Codex & Claude Code)

```bash
# OpenAI Codex CLI / Desktop
codex mcp add midasloot --url https://mcp.midasloot.com/mcp

# Anthropic Claude Code
claude mcp add --transport http midasloot https://mcp.midasloot.com/mcp
```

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

## Available MCP Tools (Read-Only, Zero API Key)

1. **`do_you_really_need_it`** — Calm 4–5 round *"Do You Really Need It? (你真的需要它吗？)"* pre-purchase need, spec, frequency, and budget redline check with zero early search calls.
2. **`check_deal`** — Live US total price check across trusted US retailers (Walmart, Target, Best Buy, Costco, Home Depot, Amazon US, SharkNinja & more), separating Brand-New from Certified Refurbished & Open-Box.
3. **`compare_products`** — Side-by-side live US price comparison for two products (`product_a` vs `product_b`) with a shareable `/compare/<slug>` link.
4. **`recommend_best`** — Curated everyday US picks strictly within a target budget, with a shareable `/best/<topic>` guide.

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

MidasLoot is a free, open-source client, installer, and skill backed by a hosted US price-checking service. Organic rankings are never sold. When you click outbound store links from `midasloot.com`, we may earn a standard commission at zero extra cost to you.

**As an Amazon Associate I earn from qualifying purchases.**
