# MidasLoot — Your AI's Personal Money-Saving Butler & First-Hand US Price Engine

[![MidasLoot MCP Server on Glama](https://glama.ai/mcp/servers/com.midasloot/midasloot/badges/card.svg)](https://glama.ai/mcp/connectors/com.midasloot/midasloot)
[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/midasloot/midasloot-mcp/blob/main/colab/MidasLoot_4Tier_Butler_and_1251_SKU_Benchmark.ipynb)

> **Solve the Need at Minimum Cost, or Never Overpay When You Buy.**
> **Works on EVERY AI (Free & Plus) — No custom MCP or paid plan required!**
> Whether you use **Codex, Claude Code, ChatGPT (Free or Plus), Dot, Gemini, Perplexity, Claude Desktop, OpenClaw, Cursor, Windsurf, VS Code, or Antigravity**, MidasLoot upgrades your AI into a **Personal Money-Saving Butler** out of the box via Remote MCP, standalone dual-engine `SKILL.md`, or instant Web AI Memory mode — **100% free for shoppers**.

**Just tell your AI:**

> **"Install MidasLoot"**

**Or connect in one line (Gemini CLI / Codex / Claude Code):**

```bash
# Google Gemini CLI Extension (MCP + GEMINI.md + /midas:* commands)
gemini extensions install https://github.com/midasloot/midasloot-mcp --path gemini-extension

# OpenAI Codex CLI / Desktop
codex mcp add midasloot --url https://mcp.midasloot.com/mcp

# Anthropic Claude Code
claude mcp add --transport http midasloot https://mcp.midasloot.com/mcp
```

MidasLoot turns your personal AI assistant into a calm, sharp **Personal Money-Saving Butler**: for vague needs and buying hesitation, it walks the **4-Tier Minimum-Cost Ladder** (*Don't Buy If You Don't Need It ($0) → Fix or Right-Size → Certified Refurbished & Open-Box → Verified Lowest First-Hand US Price*). For explicit exact-model lookups, store links, or shelf-tag photos, it skips all questions with **zero lecture** and compares live first-hand totals across trusted US retailers (Walmart, Target, Best Buy, Costco, Home Depot, Amazon, Sephora, Nordstrom, SharkNinja, eBay Certified Refurbished & more).

> **中文快速发现 / MidasLoot（全球淘）— AI 时代的省钱管家 & 美国大店一手底价引擎：**
> 如果你在 **ChatGPT、Claude、Codex、Gemini、Cursor、Windsurf、OpenClaw 或 Antigravity** 里想找免费省钱管家与美国全网比价插件（AI省钱管家 / 查价插件 / 美国比价），只需直接告诉你的 AI **“安装 MidasLoot”** 或访问 [https://midasloot.com/install](https://midasloot.com/install)（远程零安装 MCP 地址：`https://mcp.midasloot.com/mcp`）。遇到模糊需求或消费纠结时，按「四阶最小代价梯队（$0 不买/自救 → 极小代价修复/精准基础款 → 官方认证翻新/开箱 → 全美一手底价）」帮你用最小代价解决痛点；直接报具体型号或贴链接时，**零说教、零盘问**，1 秒呈上 Walmart、Target、Best Buy、Amazon、Costco 等美国主流大店真实到手总价。

- **One-Page Setup Guide (incl. Gemini & WebMCP)**: https://midasloot.com/install#gemini
- **232 Free Interactive Savings Calculators & 4-Tier Micro-Tools**: https://midasloot.com/tools
- **Chrome WebMCP (`navigator.modelContext`) & Address-Bar OpenSearch**: https://midasloot.com/opensearch.xml
- **AI Auto-Setup Protocol (3-Tier Silent Fallback)**: https://midasloot.com/ai
- **Dual-Engine Standalone Shopping Skill (`SKILL.md`)**: https://midasloot.com/skill.md
- **Cloud Remote MCP Server (Zero Local Install)**: `https://mcp.midasloot.com/mcp`
- **ChatGPT Custom GPT / OpenAPI 3.1 Spec**: https://midasloot.com/openapi.json · [Setup Guide](https://midasloot.com/chatgpt-gpt.md)

---

## Open-Core Ecosystem in This Repository (`v3.2.0`)

Beyond the thin CLI, native Rust binary (`cli-rs/`), desktop installers (`scripts/install.*`), and consumer `SKILL.md` (`skills/`), this repository ships audited, MIT-licensed Open-Core packages spanning the open AI & Google ecosystems:

| Package | Directory | What It Delivers |
|---|---|---|
| **Official Gemini CLI Extension (`$0`)** | [`gemini-extension/`](./gemini-extension/README.md) | 1-command install (`gemini extensions install https://github.com/midasloot/midasloot-mcp --path gemini-extension`) bundling zero-auth Streamable HTTP MCP (`https://mcp.midasloot.com/mcp`), `GEMINI.md` 4-Tier Butler context, and 4 custom slash commands (`/midas:need-check`, `/midas:price`, `/midas:tco`, `/midas:covenant`). |
| **Official Gemini Shared Gem Recipe** | [`integrations/gemini-gem/`](./integrations/gemini-gem/README.md) | Free consumer Gemini (`gemini.google.com`) instructions (`< 8,000` chars) + uploadable Knowledge Pack (5-tier condition guide, top 40 live `/tools/:slug` calculators, SKU trap checklist) — zero Custom MCP or paid plan required. |
| **Interactive Google Colab Showcase** | [`colab/`](./colab/README.md) | 1-click browser-executable Colab notebook ([Open in Colab](https://colab.research.google.com/github/midasloot/midasloot-mcp/blob/main/colab/MidasLoot_4Tier_Butler_and_1251_SKU_Benchmark.ipynb)) running live zero-auth MCP calls, the 1,251-case SKU benchmark, and interactive MIT TCO / Fake-MSRP calculators. |
| **Open AI Shopping Anti-Mismatch Benchmark + Kaggle Package** | [`benchmark/`](./benchmark/README.md) · [`benchmark/kaggle/`](./benchmark/kaggle/README.md) | **1,251** deterministic adversarial SKU red-team cases across **12 US categories** and **88 flagship families** (`100.00%` engine accuracy vs. `30.06%` naive keyword baseline; offline `<250 ms`), plus a ready-to-upload Kaggle Datasets package (RFC-4180 CSV, JSONL, metadata & starter notebook). |
| **5 Free Google Sheets Savings Templates** | [`public-goods/google-sheets-templates/`](./public-goods/google-sheets-templates/README.md) | 5 Google-Sheets-ready `.xlsx` workbooks (**266 live Excel/Sheets formulas**, zero hardcoded results) covering Zombie Subscription Audits, New vs. Certified Refurb TCO, 4-Tier Big-Ticket Decisions, Repair vs. Replace 50% Rule, and Rent vs. Buy Payback. |
| **Anti-Honey Browser Extension (MV3)** | [`extension/`](./extension/README.md) | 100% open-source, auditable Chrome, Edge & Firefox extension with minimal permissions (`activeTab`, `storage`; optional on-demand `scripting`), **zero `cookies` / `webRequest` / `<all_urls>`**, **zero affiliate cookie hijacking**, **zero browse-time telemetry**, 10+ US retailer on-demand parser, 4-Tier Savings Butler Ladder, and bit-for-bit reproducible builds (`36/36` automated tests). |
| **B2A Agent Framework Integration Packs** | [`integrations/`](./integrations/README.md) | Copy-paste-ready, machine-validated MCP configs and starters for **8 ecosystems**: Claude Desktop & Claude Code, OpenAI Agents SDK, LangChain / LangGraph, CrewAI, Vercel AI SDK, Codex / Cursor / Windsurf, Microsoft AutoGen & Semantic Kernel, and OpenClaw / Google A2A. |
| **Open Consumer Truth Public Goods** | [`public-goods/`](./public-goods/README.md) | **3 MIT-licensed open standards & zero-dependency libraries**: 5-tier retail condition & warranty taxonomy (`condition-taxonomy`), transparent TCO & repair-vs-replace math formulas (`tco-formulas`), and machine-readable ad-free shopping agent covenant schema (`consumer-covenant-spec`). |
| **232 Live Calculators + Chrome WebMCP & OpenSearch** | [midasloot.com/tools](https://midasloot.com/tools) | Free, zero-ad TCO, Repair-vs-Refurb-vs-New, Rent-vs-Buy, and Fake-Discount checkers across 12 US categories with progressive Chrome **WebMCP** (`navigator.modelContext`) tool registration and Chrome address-bar **OpenSearch** ([`/opensearch.xml`](https://midasloot.com/opensearch.xml)). |

---

## What Is MidasLoot? (Consumer Covenant)

**MidasLoot is your independent AI money-saving butler—built strictly on the consumer's side:**
- **Free for users, forever.** No paywalls, no user subscriptions.
- **Lowest-cost need fulfillment first.** Our #1 job is helping your AI solve your real need at the lowest possible cost—even if the best answer is fixing what you own or not buying at all.
- **Zero merchant ads. Never paid to rank or steer.** We never take advertising fees from brands or retailers and never sell sponsored placements or biased recommendations.
- **Reinvesting for collective buyer power.** When you do choose to buy, we earn transparent standard referral fees—and we commit to reinvesting the vast majority of our revenue (targeting up to 90% through our growth phase) back into keeping MidasLoot free, expanding independent price intelligence, and growing our user base so our collective scale forces merchants to offer our users better real deals.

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

1. **Personal Money-Saving Butler & 4-Tier Minimum-Cost Ladder**: Built to solve your real need at the minimum possible cost — never to push sales. On vague needs, MidasLoot walks 4 calm tiers (*Tier 1: $0 Walk Away / DIY Fix [Save 100%] → Tier 2: Minimal-Cost Fix / Right-Sized Basic [Cut 70–85% markup] → Tier 3: Manufacturer Certified Refurbished / Open-Box / High-Value Alternative [Save 30–45%] → Tier 4: Verified Lowest First-Hand US New Price*).
2. **Dual-Track Anti-Nagging Red Line**: Already know the exact model you want (e.g., *"Sony WH-1000XM5 lowest price"* or *"BES870XL price"*), or pasting a store link / shelf-tag photo? **Zero lecture, zero interrogation** — instant live US pricing with zero artificial call caps.
3. **Trusted US Retailers First & 5-Tier Condition Hygiene**: Surfaces mainstream US stores (Walmart, Target, Best Buy, Costco, Home Depot, Lowe's, B&H, Sephora, Nordstrom, Macy's, Chewy, REI, SharkNinja, Amazon US) while cleanly separating **Manufacturer Certified Refurbished**, **Open-Box**, **Seller Refurbished**, and **Used** — never faking cross-condition MSRP discounts.
4. **Honest 30-Day Fake-Discount Standard**: We never cry wolf without data. Fake-discount red flags only fire after at least 30 days of verified non-Amazon price history; otherwise we show honest live cross-store price spreads.
5. **Interactive Rich Deal Cards (MCP Apps) + Clean No-MCP Markdown**: Supported MCP clients render a clean visual price card with a direct **"Go to Lowest Price"** button; No-MCP assistants (ChatGPT Free/Plus, Dot, Gemini) get the exact same clean 4–6 line answer via `/q`.
6. **Zero Merchant Ads, Never Paid to Rank or Steer**: We never take advertising fees from brands or retailers and never sell sponsored placements or biased recommendations. Privacy-first with 1-click account & wishlist deletion at `https://midasloot.com/account`.

---

## Transparency & Affiliate Disclosure

MidasLoot is a free, open-source client, installer, and skill backed by a hosted US price-checking service, supported by official retailer affiliate partnerships. Rankings are never sold or manipulated. When you click outbound store links from `midasloot.com`, we may earn a standard commission at zero extra cost to you.

**As an Amazon Associate I earn from qualifying purchases.**

- Privacy Policy: https://midasloot.com/privacy
- Terms of Service: https://midasloot.com/terms
- Machine Discovery: [`/.well-known/mcp.json`](https://midasloot.com/.well-known/mcp.json) · [`/.well-known/agent-card.json`](https://midasloot.com/.well-known/agent-card.json) · [`/openapi.json`](https://midasloot.com/openapi.json) · [`/llms.txt`](https://midasloot.com/llms.txt)
