# MidasLoot — AI Money-Saving Butler (Open-Core Anti-Honey Browser Extension)

100% open-source, auditable Manifest V3 browser extension for **Chrome**, **Microsoft Edge**, and **Firefox**.

Built for shoppers who want honest, lowest-cost advice right before checkout — with **zero merchant ads**, **zero background tracking**, and **zero affiliate cookie hijacking**.

---

## Zero-Evil Guarantees

1. **Minimal Permissions Only**: Declares strictly `["activeTab", "storage"]` (plus optional on-demand `"scripting"` requested only if you click *Scan Page Price* or *Pin Side Card*). Zero `cookies`, zero `webRequest`, zero `history`, zero `host_permissions`, zero `<all_urls>`, zero background `content_scripts`.
2. **Strict Anti-Cookie-Hijacking**: Never reads or writes cookies, never modifies merchant links, and never overwrites creator or third-party referral cookies.
3. **Strict Amazon Compliance**: Never wraps Amazon URLs in `/go/` or third-party redirects, never stores Amazon price history, and never injects hidden tags.
4. **Zero Background Network Calls**: Zero telemetry or analytics on browse. Connects only to `https://midasloot.com` in a new tab when you explicitly click.

---

## The 4-Tier Minimum-Cost Savings Butler Ladder

- **Tier 1 — Zero-Cost Walk Away / Fix-First**: Category-tailored repair, borrow, and 72-hour cooling-off checks (*"Do you really need to buy new today?"*).
- **Tier 2 — Minimal-Cost Basic / Open-Box / Certified Refurb**: Live 30%–45% savings estimator plus a practical warranty and return-window checklist.
- **Tier 3 — Live Non-Google First-Hand Superset**: One-click jump to `https://midasloot.com/?q=<item>&max_price=<price>` and free total-cost calculators (`https://midasloot.com/tools`).
- **Tier 4 — Personal Agent (MCP) Bridge**: One-click setup (`https://midasloot.com/install`) for Claude, ChatGPT, Codex, Cursor, and any MCP client.

---

## Supported US Shopping Domains (On-Demand)

Amazon · Best Buy · Walmart · Target · Home Depot · Costco · eBay · REI · B&H Photo · Newegg · plus generic Schema.org `Product` fallback.

---

## Build, Test & Verify Locally

```bash
# 1. Build Chrome/Edge + Firefox bundles & deterministic ZIPs
node extension/build.mjs

# 2. Typecheck TypeScript strictly
npx tsc -p extension/tsconfig.json --noEmit

# 3. Run full security, parser, covenant & leak-check test suite
npx vitest run --config extension/vitest.config.ts
```

See [store-assets/AUDIT_VERIFICATION.md](./store-assets/AUDIT_VERIFICATION.md) to verify zero cookie hijacking and bit-for-bit build reproducibility in 60 seconds.

---

## Canonical Consumer Covenant

**MidasLoot is your independent AI money-saving butler—built strictly on the consumer's side:**
- **Free for users, forever.** No paywalls, no user subscriptions.
- **Lowest-cost need fulfillment first.** Our #1 job is helping your AI solve your real need at the lowest possible cost—even if the best answer is fixing what you own or not buying at all.
- **Zero merchant ads. Never paid to rank or steer.** We never take advertising fees from brands or retailers and never sell sponsored placements or biased recommendations.
- **Reinvesting for collective buyer power.** When you do choose to buy, we earn transparent standard referral fees—and we commit to reinvesting the vast majority of our revenue (targeting up to 90% through our growth phase) back into keeping MidasLoot free, expanding independent price intelligence, and growing our user base so our collective scale forces merchants to offer our users better real deals.
