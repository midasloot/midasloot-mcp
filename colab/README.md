# MidasLoot Interactive Google Colab Showcase

[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/midasloot/midasloot-mcp/blob/main/colab/MidasLoot_4Tier_Butler_and_1251_SKU_Benchmark.ipynb)

One-click interactive **Google Colab** showcase for **MidasLoot** — **zero paid API keys, zero login, zero `pip install` required**.

---

## What You Can Run in < 2 Minutes

1. **Section 1 — Live Zero-Auth Remote MCP (`POST https://mcp.midasloot.com/mcp`)**
   - Full JSON-RPC 2.0 `initialize` handshake & `tools/list` discovery.
   - Live Track A `do_you_really_need_it` call walking through the **4-Tier Minimum-Cost Ladder**.
   - Live Track B `check_deal` call comparing US retail prices while cleanly separating Brand-New, Certified Refurbished, and Open-Box stock.
2. **Section 2 — 1,251-Case Open SKU Anti-Mismatch Benchmark (<2s)**
   - Runs directly on `midasloot_sku_mismatch_1251.csv` across **12 US retail categories**, **88 flagship product families**, and **88 fake-MSRP discount traps**.
   - Renders a scorecard table & Matplotlib grouped bar chart comparing **Naive Keyword Baseline (~30.06%, 0% fake-MSRP)** vs **Structured Python Rules** vs **MidasLoot Deterministic SKU Knowledge Graph (100.00%)**.
3. **Section 3 — Interactive `tco-formulas` & `condition-taxonomy` Playground (MIT)**
   - Live `ipywidgets` sliders for **Repair vs. Certified Refurbished vs. Buy New** annualized TCO math.
   - Live **Fake-MSRP Discount Detector** across 4 real-world US retail scenarios.
   - Direct link to all **232 interactive consumer calculators**: [https://midasloot.com/tools](https://midasloot.com/tools).
4. **Section 4 — Canonical Consumer Covenant & Disclosures**
   - Verbatim consumer-first commitments and FTC / Amazon Associate disclosures.

---

## Local Verification

Validate the Kaggle 1,251-case export package, both `.ipynb` notebooks (nbformat 4 + Python `ast.parse` & `py_compile`), verbatim FTC Consumer Covenant, and zero-leak hygiene:

```bash
node colab/verify-kaggle-colab.mjs
```

---

## Consumer Covenant

**MidasLoot is your independent AI money-saving butler—built strictly on the consumer's side:**

- **Free for users, forever.** No paywalls, no user subscriptions.
- **Lowest-cost need fulfillment first.** Our #1 job is helping your AI solve your real need at the lowest possible cost—even if the best answer is fixing what you own or not buying at all.
- **Zero merchant ads. Never paid to rank or steer.** We never take advertising fees from brands or retailers and never sell sponsored placements or biased recommendations.
- **Reinvesting for collective buyer power.** When you do choose to buy, we earn transparent standard referral fees—and we commit to reinvesting the vast majority of our revenue (targeting up to 90% through our growth phase) back into keeping MidasLoot free, expanding independent price intelligence, and growing our user base so our collective scale forces merchants to offer our users better real deals.

---

*As an Amazon Associate I earn from qualifying purchases.*

**License:** MIT License
