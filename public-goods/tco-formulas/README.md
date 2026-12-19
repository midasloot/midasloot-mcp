# Open Transparent TCO & Repair-vs-Replace Formula Library

Zero-dependency, zero-hallucination ESM/TypeScript math library for honest consumer spending decisions. Every function returns its exact assumptions alongside the output so users and AI agents can inspect or override every variable.

## Included Formulas

1. **`calculateTotalCostOfOwnership(params)`** — Computes upfront + mandatory accessories + consumables (coffee pods, water filters, ink, vacuum bags) + energy + maintenance minus salvage value, plus annualized cost, cost per use, and consumable cost share.
2. **`evaluateRepairVsReplace(params)`** — Applies risk-adjusted annualized cost and the 50% repair threshold to compare keeping/DIY (`tier_1_keep_or_diy`), repairing (`tier_2_repair`), buying Manufacturer Certified Refurbished (`tier_3_certified_refurbished`), or buying new (`tier_4_buy_new`).
3. **`evaluateRentVsBuy(params)`** — Computes exact break-even months and net horizon savings for recurring rentals (ISP routers/modems, tools, storage) vs one-time purchase.
4. **`evaluateRefurbishedValue(params)`** — Adjusts refurbished discounts by warranty coverage ratio and manufacturer-backing risk to prevent false bargains.

## Example

```js
import { calculateTotalCostOfOwnership, evaluateRepairVsReplace } from "./index.mjs";

const tco = calculateTotalCostOfOwnership({
  upfrontPriceUsd: 120,
  annualConsumablesUsd: 260,
  ownershipYears: 3,
  usesPerYear: 365,
});

const repair = evaluateRepairVsReplace({
  repairCostUsd: 65,
  repairExtendedYears: 2.5,
  newPriceUsd: 549,
  newExpectedYears: 6,
  refurbPriceUsd: 349,
});
```

## License
MIT — zero tracking, zero ads, zero external dependencies.
