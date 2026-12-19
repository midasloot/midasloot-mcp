# Open Consumer Covenant Specification (`v1.0.0`)

A machine-readable JSON Schema and zero-dependency reference validator for consumer-aligned, ad-free, non-cookie-hijacking AI shopping agents and browser extensions.

## What It Verifies

Any AI agent, MCP server, or browser extension publishing a `consumer-covenant.json` manifest can be programmatically audited against 8 hard technical invariants:
1. `freeForUsersForever: true` — No user paywalls or subscriptions.
2. `acceptsMerchantAds: false` — Zero merchant advertising fees.
3. `sellsSponsoredPlacements: false` — Zero pay-to-rank steering.
4. `hijacksCreatorAffiliateCookies: false` — Never silently overwrites creator/publisher referral cookies.
5. `sellsUserBrowsingData: false` — Zero browse-time telemetry resale.
6. `cloaksAmazonLinks: false` — Direct uncloaked Amazon links only.
7. `storesAmazonLongTermPriceHistory: false` — Respects Amazon Associates data freshness boundaries.
8. `minimumDaysForFakeDiscountAlert >= 30` — Never cries "fake sale" without at least 30 days of verified non-Amazon price history.

## Files
- [`consumer-covenant.schema.json`](./consumer-covenant.schema.json) — JSON Schema Draft 2020-12
- [`midasloot.covenant.json`](./midasloot.covenant.json) — Reference implementation for MidasLoot
- [`index.mjs`](./index.mjs) & [`index.d.ts`](./index.d.ts) — Zero-dependency validator

## License
MIT — open for any consumer-aligned agent or registry to adopt.
