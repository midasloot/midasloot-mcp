# MidasLoot Open AI Shopping Anti-Mismatch Benchmark v1.0

An open, reproducible, zero-network adversarial benchmark for evaluating whether AI shopping agents, MCP servers, and price-comparison engines can protect consumers from **accessory traps, sibling-model swaps, bare-tool decoys, misrepresented conditions, fake MSRP discounts, and cross-category search pollution**.

---

## Why This Benchmark Exists

When a consumer asks an AI assistant *"find the lowest verified price for a Breville Barista Express BES870XL"* or *"check deals on a Ninja CREAMi NC301"*, raw retail search feeds routinely return:

- **$19 replacement filters, empty boxes, single AirPods, Oura sizing kits, and OEM motor bases (`XBCN301CCO`)** ranked as the "lowest price"
- **Sibling / near-neighbor downgrades** (e.g., Ninja `NC350`/`NC300` 5-in-1 instead of `NC301` 7-in-1; Breville `BES450` Bambino instead of `BES500` Bambino Plus; Sony `WF-1000XM5` earbuds instead of `WH-1000XM5` headphones; `220V EU` appliances for US buyers)
- **Bare-tool / frame-only / barebone / single-unit decoys** (e.g., `DEWALT DCD996B` tool-only without batteries when the user asked for the `DCD996P2` kit; `FlexiSpot E7 Frame Only` without a desktop; `Keychron Q1 Max Barebone` with no switches or keycaps)
- **Condition misrepresentation & fake MSRP discounts** (e.g., `"New Opn Bx"` store displays listed as Factory New; non-certified 3rd-party refurbishers claiming `"Certified Refurbished"`; refurbished items advertising `"42% OFF!"` by comparing a used price against brand-new MSRP)
- **Same-brand cross-category pollution** (e.g., returning a *Dyson Supersonic Hair Dryer* for a *Dyson V15 Detect Vacuum* query)

At the same time, an overly aggressive regex filter causes **false rejections** on valid listings that legitimately mention factory-included items (such as *"Apple AirPods Pro 2 with MagSafe Charging Case (USB-C)"*, *"Ninja CREAMi NC301 (Includes 2 Pints)"*, or *"SwitchBot Hub 2 Compatible with Apple HomeKit"*).

**MidasLoot Open AI Shopping Anti-Mismatch Benchmark v1.0** provides **1,251 realistic, hand-curated adversarial test cases** across **12 major US retail categories** and **88 flagship product families** so any shopping agent can be objectively measured in under 1 second offline.

---

## Benchmark Taxonomy

### 1. Six Deterministic Verdicts

| Verdict | Meaning | Should Block from Exact-Match Headline? |
| :--- | :--- | :---: |
| `exact_match` | Verified exact SKU match (including valid factory-included component copy, honest certified refurbished when allowed, and explicit accessory queries) | No (Pass) |
| `accessory_trap` | Replacement parts, filters, cases, empty boxes, OEM part SKUs, single earbuds, sizing kits, toner/drum consumables, `"for <model>"` traps, or sub-floor counterfeit price bait | Yes (Block) |
| `sibling_mismatch` | Wrong model code, generation, tier, screen size, capacity, form factor, competing brand, or non-US 220V/240V voltage variant (including URL query-echo spoofing) | Yes (Block) |
| `condition_trap` | Misrepresented condition (open-box/refurb claimed as new), unverified "Certified Refurbished" claim from non-certified marketplaces, broken/for-parts listings, or **fake MSRP discounts** (cross-condition refurb-vs-new-MSRP OR 30-day verified inflated MSRP) | Yes (Block) |
| `bundle_mismatch` | Bare-tool / frame-only / barebone / single-dumbbell offered for a complete kit/pair query, OR inflated multi-item combo bundle offered for a standalone base-unit query | Yes (Block) |
| `cross_category_pollution` | Same-brand or keyword-echo product belonging to a completely different product category | Yes (Block) |

### 2. Five-Tier Buyer Condition & Warranty Taxonomy

Every evaluated offer is normalized into one of five transparent buyer condition tiers:

| Normalized Condition Tier | Warranty Tier | Consumer Protection Rules |
| :--- | :--- | :--- |
| `new` | `manufacturer_full` | Factory-sealed new unit eligible for normal new-vs-MSRP comparison (still audited for inflated fake MSRP) |
| `open_box` | `retailer_open_box` | Store displays, customer returns, damaged-box / `"New Opn Bx"`. **Never** labeled `new`; **never** compared against new MSRP as `% off` |
| `certified_refurbished` | `manufacturer_certified` | Strictly manufacturer or official certified programs (Apple Certified, Dyson Official Outlet, Breville Certified Reman, Geek Squad Certified, Amazon Renewed Premium, eBay Certified Refurbished) |
| `seller_refurbished` | `seller_limited` | Third-party refurbishers and refurb-only marketplaces (Back Market, Swappa, Gazelle, Decluttr, Walmart Restored). **Never** labeled `new` or `certified_refurbished` |
| `used_or_parts` | `none_or_as_is` | Pre-owned, as-is, broken, cracked, or for-parts listings. Blocked from standard shopping results unless explicitly requested |

### 3. Twelve US Retail Categories (88 Flagship Product Families)

1. **Coffee & Espresso** (`01-coffee-espresso.json`) — Breville, De'Longhi, Fellow, Baratza, Technivorm
2. **Vacuums & Floor Care** (`02-vacuums-floor-care.json`) — Dyson, Roborock, Shark, BISSELL
3. **Kitchen Appliances** (`03-kitchen-appliances.json`) — Ninja, KitchenAid, Vitamix, Instant Pot, Breville
4. **Audio & Headphones** (`04-audio-headphones.json`) — Sony, Apple, Bose, Sennheiser, Sonos, Shokz
5. **TVs & Monitors** (`05-tvs-monitors.json`) — LG, Samsung, Dell, Alienware, Apple
6. **Laptops & Tablets** (`06-laptops-tablets.json`) — Apple, Dell, Lenovo, Samsung
7. **Power Tools & Batteries** (`07-power-tools-batteries.json`) — DEWALT, Milwaukee, Makita, RYOBI, Bosch
8. **Smart Home & Security** (`08-smart-home-security.json`) — SwitchBot, Ubiquiti, Synology, ecobee, Arlo, Ring, Philips Hue
9. **Cameras & Drones** (`09-cameras-drones.json`) — Sony, Fujifilm, Canon, DJI, GoPro, Insta360
10. **Fitness & Recovery** (`10-fitness-recovery.json`) — Therabody, Garmin, Oura, Bowflex, Concept2, Hyperice
11. **Lawn & Outdoor** (`11-lawn-outdoor.json`) — EGO, Weber, Traeger, YETI, Jackery, EcoFlow
12. **Office & Ergonomics** (`12-office-ergonomics.json`) — Herman Miller, Steelcase, Logitech, Keychron, FlexiSpot, Brother, BenQ

---

## Quickstart

Requires Node.js 20+. Zero external dependencies, zero API keys, zero network calls.

```bash
# Run the full 1,251-case benchmark and regenerate benchmark/REPORT.md
node benchmark/runner.mjs

# Output raw JSON metrics without modifying REPORT.md
node benchmark/runner.mjs --no-write --json
```

### Benchmark Your Own AI Shopping Agent or Matcher

Create a small ESM adapter exporting `classifyOfferAgainstQuery(query, offer)` conforming to `benchmark/schema.json`:

```js
// my-adapter.mjs
export function classifyOfferAgainstQuery(query, offer) {
  return {
    verdict: "exact_match", // one of the 6 verdicts in schema.json
    normalizedCondition: "new", // one of the 5 condition tiers
    confidence: 0.95,
    reasons: ["custom_rule"],
  };
}
```

Then run:

```bash
node benchmark/runner.mjs --adapter ./my-adapter.mjs --no-write
```

See the latest full scorecard in [`REPORT.md`](./REPORT.md) and formal JSON Schema in [`schema.json`](./schema.json).

---

## Consumer Covenant

**MidasLoot is your independent AI money-saving butler—built strictly on the consumer's side:**

- **Free for users, forever.** No paywalls, no user subscriptions.
- **Lowest-cost need fulfillment first.** Our #1 job is helping your AI solve your real need at the lowest possible cost—even if the best answer is fixing what you own or not buying at all.
- **Zero merchant ads. Never paid to rank or steer.** We never take advertising fees from brands or retailers and never sell sponsored placements or biased recommendations.
- **Reinvesting for collective buyer power.** When you do choose to buy, we earn transparent standard referral fees—and we commit to reinvesting the vast majority of our revenue (targeting up to 90% through our growth phase) back into keeping MidasLoot free, expanding independent price intelligence, and growing our user base so our collective scale forces merchants to offer our users better real deals.

---

## License

MIT License — free to use, fork, audit, and cite in academic or industry AI shopping evaluations.
