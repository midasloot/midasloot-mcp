# Open Retail Product Condition & Refurbished Warranty Taxonomy

An open, vendor-neutral JSON Schema (`v1.0.0`) and zero-dependency ESM/TypeScript library for normalizing retail product conditions into 5 unambiguous tiers and catching misleading MSRP anchor discounts.

## Why This Exists

Retail feeds routinely mix **Brand New**, **Open-Box**, **Manufacturer Certified Refurbished**, **3rd-Party Seller Refurbished**, and **Used / For-Parts** listings under vague labels — and advertise *"45% OFF MSRP!"* by anchoring a refurbished or used unit against a brand-new MSRP.

## 5 Canonical Tiers

| Tier | `comparableToNewMsrp` | Typical Warranty Baseline | Examples |
|---|---|---|---|
| `new` | `true` | Manufacturer (365+ days) | Factory-sealed retail stock, eBay `1000` |
| `open_box` | `false` | Authorized retailer / 30–365 days | Best Buy Open-Box Excellent/Good/Fair, eBay `1500` |
| `certified_refurbished` | `false` | Manufacturer / Marketplace Certified (365–730 days) | Apple/Dyson/Shark Official Refurbished, eBay `2000` |
| `seller_refurbished` | `false` | Seller / Renewed program (30–90 days) | Amazon Renewed, Walmart Restored, eBay `2500` |
| `used_or_parts` | `false` | None / Unknown | Pre-owned (`3000`) or Parts-Only (`7000`, `isBuyableCompleteUnit: false`) |

## Usage

```js
import { normalizeCondition, validateConditionRecord, detectFakeMsrpDiscount } from "./index.mjs";

const cond = normalizeCondition({ rawLabel: "Certified Refurbished", sourceCode: "2000" });
const check = validateConditionRecord(cond);
const msrpAudit = detectFakeMsrpDiscount({
  listingPriceUsd: 399,
  claimedListPriceUsd: 699,
  conditionTier: cond.tier,
  peerNewMedianUsd: 549,
});
```

## License
MIT — free to adopt in any price engine, personal finance tool, or AI shopping agent.
