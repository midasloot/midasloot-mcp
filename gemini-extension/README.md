# MidasLoot — Official Gemini CLI Extension

Turn [Gemini CLI](https://github.com/google-gemini/gemini-cli) into your independent **AI Money-Saving Butler & Live US Price Engine** in one command—`$0` forever, zero API keys, zero OAuth setup, and zero merchant ads.

- **MCP Endpoint (Streamable HTTP, Read-Only):** `https://mcp.midasloot.com/mcp`
- **Free Interactive Calculators (230+ TCO / Repair / Refurb / Rent-vs-Buy Tools):** `https://midasloot.com/tools`
- **License:** MIT

---

## 1-Command Install

Install directly from GitHub (or from a local checkout of this directory):

```bash
# Install from the official Open-Core GitHub repository
gemini extensions install https://github.com/midasloot/midasloot-mcp --path gemini-extension

# Or install directly from a local clone
gemini extensions install ./gemini-extension
```

For local extension development (hot-reload symlink without copying):

```bash
gemini extensions link ./gemini-extension
```

### Alternative: Manual `~/.gemini/settings.json` (MCP-Only)

If you prefer adding only the remote Streamable HTTP MCP server without installing the full extension or custom slash commands:

```json
{
  "mcpServers": {
    "midasloot": {
      "httpUrl": "https://mcp.midasloot.com/mcp"
    }
  }
}
```

---

## Included Custom Slash Commands

Once installed, restart Gemini CLI (or run `/commands reload`) and use:

| Command | Mode | Example |
| :--- | :--- | :--- |
| `/midas:need-check <item or need>` | **Track A (4-Tier Ladder)** — Calmly tests `$0 Walk Away/Fix` -> `Right-Sized Basic` -> `Certified Refurbished` -> `Verified New` | `/midas:need-check thinking about a $700 espresso machine` |
| `/midas:price <model, URL, or tag>` | **Track B (Zero Lecture)** — Instant live US store price check & Certified Refurbished separation | `/midas:price Breville BES870XL` |
| `/midas:tco <product or quote>` | **True Cost Math** — 3-5 year consumables, repair-vs-replace 50% rule, rent-vs-buy payback + `/tools` bridge | `/midas:tco Dyson V15 battery repair vs refurb` |
| `/midas:covenant [question]` | **Consumer Covenant** — Inspect MidasLoot's 4 commitments, zero-ad pledge, and affiliate transparency | `/midas:covenant how do you rank stores?` |

You can also just talk naturally in Gemini CLI (*"Check the lowest US price for Sony WH-1000XM5"* or *"Do I really need a countertop nugget ice maker?"*). MidasLoot stays completely silent during coding, debugging, and non-shopping tasks.

---

## 60-Second Privacy & Zero-Ad Verification

Verify everything this extension does before trusting it—it is 100% plain-text JSON, Markdown, and TOML with **zero executable code**:

1. **Inspect the manifest (`gemini-extension.json`):** Confirm it declares **zero** shell hooks, **zero** local binaries, **zero** `settings` / credentials, and points exclusively to `https://mcp.midasloot.com/mcp` via `httpUrl`.
2. **Inspect the context rules (`GEMINI.md`) & commands (`commands/midas/*.toml`):** Confirm there are zero hidden prompts, zero telemetry endpoints, and zero paid merchant placements.
3. **Check installed status in Gemini CLI:**
   ```bash
   gemini extensions list
   ```
4. **Run the offline automated validator:**
   ```bash
   node gemini-extension/verify-gemini-extension.mjs
   ```

---

## Consumer Covenant

**MidasLoot is your independent AI money-saving butler—built strictly on the consumer's side:**
- **Free for users, forever.** No paywalls, no user subscriptions.
- **Lowest-cost need fulfillment first.** Our #1 job is helping your AI solve your real need at the lowest possible cost—even if the best answer is fixing what you own or not buying at all.
- **Zero merchant ads. Never paid to rank or steer.** We never take advertising fees from brands or retailers and never sell sponsored placements or biased recommendations.
- **Reinvesting for collective buyer power.** When you do choose to buy, we earn transparent standard referral fees—and we commit to reinvesting the vast majority of our revenue (targeting up to 90% through our growth phase) back into keeping MidasLoot free, expanding independent price intelligence, and growing our user base so our collective scale forces merchants to offer our users better real deals.

> *As an Amazon Associate I earn from qualifying purchases. MidasLoot is free to use and may earn affiliate commissions at no extra cost to you.*
