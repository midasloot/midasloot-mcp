# midasloot-mcp (v3.0.4)

Free **AI-Native Personal Money-Saving Butler & First-Hand US Price Engine** (MCP Server + CLI) for Codex, Claude, Cursor, Windsurf & any AI Assistant. Uses the **4-Tier Minimum-Cost Ladder** (*$0 Walk Away/Fix → Minimal-Cost Fix/Right-Sized Basic → Certified Refurbished/Open-Box → Verified Lowest US Price*) for vague needs, and delivers **zero-lecture** instant US retail price checks for exact model queries.

- **One-Page Setup Guide**: https://midasloot.com/install
- **AI Auto-Setup Protocol**: https://midasloot.com/ai
- **Cloud Remote MCP Server (Zero Local Install)**: `https://mcp.midasloot.com/mcp`

## What Is MidasLoot? (Consumer Covenant)

**MidasLoot is your independent AI money-saving butler—built strictly on the consumer's side:**
- **Free for users, forever.** No paywalls, no user subscriptions.
- **Lowest-cost need fulfillment first.** Our #1 job is helping your AI solve your real need at the lowest possible cost—even if the best answer is fixing what you own or not buying at all.
- **Zero merchant ads. Never paid to rank or steer.** We never take advertising fees from brands or retailers and never sell sponsored placements or biased recommendations.
- **Reinvesting for collective buyer power.** When you do choose to buy, we earn transparent standard referral fees—and we commit to reinvesting the vast majority of our revenue (targeting up to 90% through our growth phase) back into keeping MidasLoot free, expanding independent price intelligence, and growing our user base so our collective scale forces merchants to offer our users better real deals.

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

1. **`do_you_really_need_it`** — Personal Money-Saving Butler brain implementing the **4-Tier Minimum-Cost Ladder** (*$0 Walk Away/Fix → Right-Sized Basic → Certified Refurbished → Verified Lowest US Price*) and **Dual-Track Anti-Nagging** (zero lecture on exact model checks) with zero early search calls.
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
