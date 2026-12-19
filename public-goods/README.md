# Open Consumer Truth — Public Goods Matrix

Vendor-neutral, zero-dependency, MIT-licensed open data standards and transparent utilities for honest retail price comparison, product condition hygiene, Total Cost of Ownership (TCO) math, and ad-free AI shopping agents.

Built to be embedded in any personal finance app, open-source price tracker, browser extension, or AI Agent framework — with **zero ads, zero tracking, and zero external dependencies**.

## Packages & Open Standards

| Public Good | Purpose | Artifacts |
|---|---|---|
| **[`condition-taxonomy/`](./condition-taxonomy/)** | 5-tier retail condition & refurbished warranty normalization (`new`, `open_box`, `certified_refurbished`, `seller_refurbished`, `used_or_parts`) + fake-MSRP discount detector | JSON Schema (`v1.0.0`), ESM JS + TypeScript `.d.ts` |
| **[`tco-formulas/`](./tco-formulas/)** | Transparent Total Cost of Ownership (TCO), Repair-vs-Replace, Rent-vs-Buy, and Refurbished-Value math libraries with explicit assumptions and NaN-safe guards | ESM JS + TypeScript `.d.ts` |
| **[`consumer-covenant-spec/`](./consumer-covenant-spec/)** | Machine-readable specification & validator for ad-free, non-cookie-hijacking consumer shopping agents | JSON Schema (`v1.0.0`), Reference Manifest, ESM Validator |

## Run Automated Verification

```bash
node public-goods/test.mjs
```

## License
MIT
