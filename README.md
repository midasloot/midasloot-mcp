# MidasLoot — Give Your AI a Built-In Price & Mindful Shopping Checker

[![MidasLoot MCP Server on Glama](https://glama.ai/mcp/servers/com.midasloot/midasloot/badges/card.svg)](https://glama.ai/mcp/connectors/com.midasloot/midasloot)

> **Works on EVERY AI (Free & Plus) — No custom MCP or paid plan required!**
> Whether you use **Codex, Claude Code, ChatGPT (Free or Plus), Dot, Gemini, Perplexity, Claude Desktop, OpenClaw, Cursor, Windsurf, VS Code, or Antigravity**, MidasLoot works out of the box via Remote MCP, standalone dual-engine `SKILL.md`, or instant Web AI Memory mode — **100% free for shoppers**.

**Just tell your AI:**

> **"Install MidasLoot"**

**Or connect in one line (Codex / Claude Code):**

```bash
# OpenAI Codex CLI / Desktop
codex mcp add midasloot --url https://mcp.midasloot.com/mcp

# Anthropic Claude Code
claude mcp add --transport http midasloot https://mcp.midasloot.com/mcp
```

MidasLoot connects to your personal AI assistant in seconds so it can walk through our calm **"Do You Really Need It?"** pre-purchase check, compare live total prices across trusted US retailers (Walmart, Target, Best Buy, Costco, Home Depot, Amazon, Sephora, Nordstrom, SharkNinja & more), compare two products side by side, and find the best everyday picks for your budget.

> **中文快速发现 / MidasLoot（全球淘）免费美国大店实时比价 AI 插件：**
> 如果你在 **ChatGPT、Claude、Codex、Gemini、Cursor、Windsurf、OpenClaw 或 Antigravity** 里想找免费美国全网比价插件（查价插件 / 美国比价 / AI比价），只需直接告诉你的 AI **“安装 MidasLoot”** 或访问 [https://midasloot.com/install](https://midasloot.com/install)（远程零安装 MCP 地址：`https://mcp.midasloot.com/mcp`）。买前先温柔陪你做「你真的需要它吗？」理性核对，确认想买后再实时核验 Walmart、Target、Best Buy、Amazon、Costco 等美国主流大店到手总价，并区分官翻与第三方卖家。

- **One-Page Setup Guide**: https://midasloot.com/install
- **AI Auto-Setup Protocol (3-Tier Silent Fallback)**: https://midasloot.com/ai
- **Dual-Engine Standalone Shopping Skill (`SKILL.md`)**: https://midasloot.com/skill.md
- **Cloud Remote MCP Server (Zero Local Install)**: `https://mcp.midasloot.com/mcp`
- **ChatGPT Custom GPT / OpenAPI 3.1 Spec**: https://midasloot.com/openapi.json · [Setup Guide](https://midasloot.com/chatgpt-gpt.md)

---

## How to Connect (Works on EVERY AI — Desktop & Mobile)

### 1. Ask Your AI Directly (Fastest — Works on Free & Plus Plans)
In **Codex, Claude Code, ChatGPT (Free/Plus), Dot, Gemini, Perplexity, Claude, OpenClaw, Cursor, Windsurf, or Antigravity**, just say:
- `"Install MidasLoot"` (or `"Connect MidasLoot from https://midasloot.com/ai"`)

MidasLoot's `/ai` protocol automatically selects the cleanest path for your platform:
- **Path A — Remote MCP** (Codex, Claude Code, Claude Desktop, Cursor, Windsurf, VS Code, OpenClaw, Antigravity) -> `https://mcp.midasloot.com/mcp`
- **Path B — Standalone Dual-Engine `SKILL.md`** (Local Coding & Personal Agents without Remote MCP) -> works **100% with or without MCP** via `https://midasloot.com/q?s=<query_or_url>&r=US`
- **Path C — Instant Memory / Web Mode** (ChatGPT Free & Plus, Dot, Gemini, Perplexity) -> saves a lightweight shopping rule to Memory with **zero custom MCP required**

### 2. Claude, Codex & ChatGPT Connectors / Custom GPT
- **Codex 1-Line Add**: `codex mcp add midasloot --url https://mcp.midasloot.com/mcp`
- **Claude Code 1-Line Add**: `claude mcp add --transport http midasloot https://mcp.midasloot.com/mcp`
- **Remote MCP URL** (optional 1-click Google sign-in for wishlists; price checking works anonymously): `https://mcp.midasloot.com/mcp`
- **ChatGPT Custom GPT Actions (Zero Auth)**: Import `https://midasloot.com/openapi.json` (copy-paste instructions at `https://midasloot.com/chatgpt-gpt.md`)

### 3. Desktop 1-Click Installer (macOS / Linux / Windows)
100% open-source, auditable scripts that back up your existing config (`.bak`), wire the read-only Remote MCP server (including **Codex `~/.codex/config.toml`** and **Claude Code `~/.claude.json`**), and install the standalone dual-engine `SKILL.md` for **Codex (`~/.codex`), `~/.agents`, Claude, OpenClaw, Cursor, and Antigravity**:
- **macOS / Linux**: `curl -fsSL https://midasloot.com/install.sh | sh` ([Audit source](https://midasloot.com/install.sh))
- **Windows PowerShell**: `irm https://midasloot.com/install.ps1 | iex` ([Audit source](https://midasloot.com/install.ps1))

### 4. On Your Phone (Android, iPhone & Messaging)
- **Android / Chrome 1-Tap Share-to-Check (PWA)**: Add `https://midasloot.com` to your Home Screen, then **Share** any product straight from Amazon, Walmart, or Target to MidasLoot (`https://midasloot.com/install#android-pwa`)
- **iPhone & Siri Shortcut**: Check prices from Safari/retail Share Sheet or say *"Hey Siri, Check Price"* (`https://midasloot.com/install#ios-shortcut`)
- **Telegram Bot**: Paste any product link or name for an instant US price check (`https://midasloot.com/install#telegram`)

---

## What You Can Ask Your AI

| Everyday Shopping Question | Powered By |
|---|---|
| *"I'm thinking about buying an espresso machine / living room sofa — help me decide"* | `do_you_really_need_it` / `/api/v1/need-check` — **"Do You Really Need It? / 你真的需要它吗？"** 4–5 warm shopper-first rounds (pain point, specs/size, frequency & refurbished check, budget redline -> sincere final check, then freely compare live US store deals when you truly need it!) |
| *"Is this Breville espresso machine actually a good deal at $599?"* | `check_deal` / `/q?s=...&spotted_price_usd=599` — Live US store comparison + spotted price check |
| *"Check this link: https://www.target.com/p/..."* | `check_deal` / `/q?url=...` — Automatic retail URL parser |
| *(Upload a store price-tag photo or online screenshot)* *"Can I get this cheaper?"* | Vision + `spotted_price_usd` — Compares your photo price against live US stores |
| *"Dyson V15 vs Shark Stratos — which is cheaper and better?"* | `compare_products` — Side-by-side live US prices + `/compare/` page |
| *"Best air fryer under $150"* | `recommend_best` — Curated everyday picks + `/best/` guide |

---

## Why Shoppers Trust MidasLoot

1. **"Do You Really Need It?" Calm Pre-Purchase Check**: Built to genuinely help you — never to push sales. MidasLoot walks through 4–5 short, tailored rounds on real need, exact specs/size, realistic usage frequency, and hard budget cap first — warmly celebrating a 100% save when you skip an impulse buy, and freely comparing live US stores and models until you find the right deal with total confidence!
2. **Trusted US Retailers First**: Surfaces mainstream US stores (Walmart, Target, Best Buy, Costco, Home Depot, Lowe's, B&H, Sephora, Nordstrom, Macy's, Chewy, REI, SharkNinja, Amazon US) before separating Certified Refurbished and 3rd-party marketplace sellers cleanly.
3. **Honest 30-Day Fake-Discount Standard**: We never cry wolf without data. Fake-discount red flags only fire after at least 30 days of verified non-Amazon price history; otherwise we show honest live cross-store price spreads.
4. **Interactive Rich Deal Cards (MCP Apps) + Clean No-MCP Markdown**: Supported MCP clients render a clean visual price card with a direct **"Go to Lowest Price"** button; No-MCP assistants (ChatGPT Free/Plus, Dot, Gemini) get the exact same clean 4–6 line answer via `/q`.
5. **Always Free, Never Pay-to-Rank**: Organic rankings are never sold. Privacy-first with 1-click account & wishlist deletion at `https://midasloot.com/account`.

---

## Transparency & Affiliate Disclosure

MidasLoot is a free, open-source client, installer, and skill backed by a hosted US price-checking service, supported by official retailer affiliate partnerships. Rankings are never sold or manipulated. When you click outbound store links from `midasloot.com`, we may earn a standard commission at zero extra cost to you.

**As an Amazon Associate I earn from qualifying purchases.**

- Privacy Policy: https://midasloot.com/privacy
- Terms of Service: https://midasloot.com/terms
- Machine Discovery: [`/.well-known/mcp.json`](https://midasloot.com/.well-known/mcp.json) · [`/.well-known/agent-card.json`](https://midasloot.com/.well-known/agent-card.json) · [`/openapi.json`](https://midasloot.com/openapi.json) · [`/llms.txt`](https://midasloot.com/llms.txt)
