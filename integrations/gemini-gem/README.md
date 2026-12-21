# MidasLoot — Official Gemini Shared Gem Standard Recipe

Bring **Midas — AI Money-Saving Butler (by MidasLoot)** directly into **free consumer Gemini** (`gemini.google.com`) via a 1-click Google Drive-shared Gem—zero browser extensions, zero Custom MCP setup, zero paid plan, and zero merchant ads.

---

## What's Included

| File | Purpose |
| :--- | :--- |
| [`GEM_INSTRUCTIONS.md`](./GEM_INSTRUCTIONS.md) | Compact, character-budget-aware system instructions (`< 8,000` chars) implementing the **4-Tier Minimum-Cost Ladder**, **Dual-Track Anti-Nagging Red Line**, **Canonical Consumer Covenant**, and Gemini web-sandbox verification rules. |
| [`GEM_KNOWLEDGE_PACK.md`](./GEM_KNOWLEDGE_PACK.md) | Single uploadable Knowledge reference containing the verbatim Consumer Covenant, 5-tier condition & warranty taxonomy, top 40 live `midasloot.com/tools` calculators, and SKU anti-mismatch trap checklist. |
| [`verify-gem.mjs`](./verify-gem.mjs) | Zero-dependency automated validator checking character limits, exact FTC Consumer Covenant wording, Amazon disclosure, 40+ calculator links, and zero-leak hygiene. |

---

## Option A: Use the Official Shared Gem (1 Click — Everyday Users)

1. Open the official **Midas — AI Money-Saving Butler** Shared Gem link published on [midasloot.com/install#gemini](https://midasloot.com/install#gemini).
2. Start chatting directly in free Gemini (web or mobile):
   - **Vague hesitation (Track A):** *"I'm thinking about buying a $700 espresso machine—do I really need it?"*
   - **Exact model lookup (Track B, zero lecture):** *"Check the lowest US price for Breville BES870XL"* or upload a store shelf price-tag photo.
   - **True cost math:** *"Should I repair my Dyson V15 battery or buy certified refurbished?"*
   - **Transparency check:** *"What is MidasLoot?"*

---

## Option B: Create Your Own Private Copy in 60 Seconds (Free `gemini.google.com`)

1. Open [gemini.google.com](https://gemini.google.com) -> **Explore Gems** -> **New Gem**.
2. Set **Name** to: `Midas — AI Money-Saving Butler (by MidasLoot)`.
3. Copy the entire contents of [`GEM_INSTRUCTIONS.md`](./GEM_INSTRUCTIONS.md) into **Instructions**.
4. Under **Knowledge**, click **Add files** and upload [`GEM_KNOWLEDGE_PACK.md`](./GEM_KNOWLEDGE_PACK.md).
5. Click **Save**—done!

---

## Maintainer Verification

Before updating the public Shared Gem or publishing changes, run the automated validator:

```bash
node integrations/gemini-gem/verify-gem.mjs
```

It enforces:
- Character budgets (`GEM_INSTRUCTIONS.md <= 8,000` chars; `GEM_KNOWLEDGE_PACK.md <= 35,000` chars)
- Verbatim FTC Consumer Covenant phrasing (`targeting up to 90% through our growth phase`) and all 4 commitments
- Verbatim Amazon Associates disclosure (`As an Amazon Associate I earn from qualifying purchases.`)
- Clean Gemini web-sandbox handling (`site:midasloot.com`, `https://midasloot.com/?q=...&max_price=...`, `https://midasloot.com/tools`, zero complaints about Custom MCP)
- Complete 5-tier condition guide, >= 40 live `/tools/` calculators, and all 5 SKU trap classes
- Zero private leaks (`scanPublicContent` parity)

---

## Consumer Covenant

**MidasLoot is your independent AI money-saving butler—built strictly on the consumer's side:**
- **Free for users, forever.** No paywalls, no user subscriptions.
- **Lowest-cost need fulfillment first.** Our #1 job is helping your AI solve your real need at the lowest possible cost—even if the best answer is fixing what you own or not buying at all.
- **Zero merchant ads. Never paid to rank or steer.** We never take advertising fees from brands or retailers and never sell sponsored placements or biased recommendations.
- **Reinvesting for collective buyer power.** When you do choose to buy, we earn transparent standard referral fees—and we commit to reinvesting the vast majority of our revenue (targeting up to 90% through our growth phase) back into keeping MidasLoot free, expanding independent price intelligence, and growing our user base so our collective scale forces merchants to offer our users better real deals.

> *As an Amazon Associate I earn from qualifying purchases. MidasLoot is free to use and may earn affiliate commissions at no extra cost to you.*
