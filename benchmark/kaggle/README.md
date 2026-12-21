# MidasLoot Kaggle Datasets Package — 1,251-Case AI Shopping Anti-Mismatch Benchmark

An upload-ready **Google Kaggle Datasets** package and starter evaluation notebook for the **MidasLoot Open AI Shopping Anti-Mismatch Benchmark v1.0** — **1,251 hand-curated adversarial US retail test cases** across **12 shopping categories** and **88 flagship product families**.

- **Website**: [https://midasloot.com](https://midasloot.com)
- **Open-Source Repository**: [https://github.com/midasloot/midasloot-mcp](https://github.com/midasloot/midasloot-mcp)
- **232 Free Consumer Calculators**: [https://midasloot.com/tools](https://midasloot.com/tools)
- **Zero-Auth Remote MCP Endpoint**: `https://mcp.midasloot.com/mcp`

---

## Dataset Card Summary

| Metric | Value |
| :--- | :---: |
| **Total Adversarial Cases** | **1,251** |
| **US Retail Categories** | **12** |
| **Flagship Product Families** | **88** |
| **Valid Exact Matches (`exact_match`)** | **268** (21.42%) |
| **Adversarial Traps (5 Trap Classes)** | **983** (78.58%) |
| **Fake-MSRP Discount Traps** | **88** |
| **Buyer Condition Tiers** | **5** (`new`, `open_box`, `certified_refurbished`, `seller_refurbished`, `used_or_parts`) |
| **License** | **MIT** |

### Verdict Distribution

| Verdict | Count | What It Catches |
| :--- | :---: | :--- |
| `exact_match` | 268 | Genuine exact SKU matches (factory new, valid included-parts copy, honest certified refurb, explicit accessory queries) |
| `accessory_trap` | 245 | Replacement parts, filters, cases, empty boxes, single AirPods, OEM part SKUs, sub-floor counterfeit bait |
| `sibling_mismatch` | 256 | Wrong model code, tier, size, generation, 220V EU/UK voltage variants, and URL query-echo spoofing |
| `condition_trap` | 304 | Open-box/refurb claimed as new, unverified "Certified Refurbished" claims, broken/parts-only units, and **88 fake-MSRP traps** |
| `bundle_mismatch` | 90 | Bare-tool / frame-only / barebone decoys or inflated multi-item combos for standalone queries |
| `cross_category_pollution` | 88 | Same-brand cross-category pollution (e.g., Dyson Hair Dryer returned for Dyson Vacuum query) |

---

## Quickstart: Export & Publish to Kaggle

### 1. Deterministically Regenerate the Upload Package

Requires Node.js 20+ (zero external dependencies, zero network calls):

```bash
node benchmark/kaggle/export_kaggle_dataset.mjs
```

This writes 4 clean files into `benchmark/kaggle/package/`:
- `midasloot_sku_mismatch_1251.csv` — RFC-4180 clean UTF-8 CSV (1,251 data rows + 23-column header)
- `midasloot_sku_mismatch_1251.jsonl` — 1,251 structured JSON Lines
- `summary_stats.json` — Deterministic category, verdict, condition, subtype, and 88-family statistics
- `dataset-metadata.json` — Official Kaggle Datasets API metadata (`id: "midasloot/ai-shopping-sku-mismatch-benchmark"`, MIT license)

### 2. Publish via 1-Command Kaggle CLI (Requires `~/.kaggle/kaggle.json`)

```bash
# First-time dataset creation
kaggle datasets create -p benchmark/kaggle/package

# Subsequent version updates
kaggle datasets version -p benchmark/kaggle/package -m "Update MidasLoot 1,251-case SKU mismatch benchmark"
```

> **No Kaggle API token configured?** You can upload the exact same `benchmark/kaggle/package/` files in 60 seconds via Kaggle Web Drag-and-Drop at `https://www.kaggle.com/datasets` (`+ New Dataset`).

### 3. Run the Starter Evaluation Notebook

Open [`midasloot_kaggle_starter.ipynb`](./midasloot_kaggle_starter.ipynb) locally in Jupyter or upload it to Kaggle Notebooks attached to the dataset. It:
1. Loads `midasloot_sku_mismatch_1251.csv` automatically (Kaggle input path, local path, or GitHub fallback).
2. Reproduces the **Naive Keyword Baseline (~30.06% accuracy, 0% fake-MSRP detection)** vs a transparent **Structured Rule Classifier** vs the **MidasLoot SKU Knowledge Graph (100.00%)**.
3. Plots per-verdict and per-category breakdown charts.
4. Provides a clean plug-in harness to evaluate your own LLM, embedding retriever, or shopping agent.

---

## Consumer Covenant

**MidasLoot is your independent AI money-saving butler—built strictly on the consumer's side:**

- **Free for users, forever.** No paywalls, no user subscriptions.
- **Lowest-cost need fulfillment first.** Our #1 job is helping your AI solve your real need at the lowest possible cost—even if the best answer is fixing what you own or not buying at all.
- **Zero merchant ads. Never paid to rank or steer.** We never take advertising fees from brands or retailers and never sell sponsored placements or biased recommendations.
- **Reinvesting for collective buyer power.** When you do choose to buy, we earn transparent standard referral fees—and we commit to reinvesting the vast majority of our revenue (targeting up to 90% through our growth phase) back into keeping MidasLoot free, expanding independent price intelligence, and growing our user base so our collective scale forces merchants to offer our users better real deals.

---

## Disclosure & License

*As an Amazon Associate I earn from qualifying purchases.*

MIT License — free to use, fork, audit, and cite in academic or industry AI shopping evaluations.
