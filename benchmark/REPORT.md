# MidasLoot Open AI Shopping Anti-Mismatch Benchmark — Scorecard Report

> **Benchmark Version**: v1.0.0  
> **Evaluated Engine**: MidasLoot Deterministic SKU Anti-Mismatch Knowledge Graph (v1.0)  
> **Knowledge Graph Coverage**: 12 US Retail Categories · 88 Flagship Product Families · 178 Sibling Conflict Rules  
> **Total Adversarial Test Cases**: **1,251** (zero network calls · executed in **76 ms**)

---

## 1. Executive Summary (MidasLoot SKU Graph vs. Naive Keyword Baseline)

| Metric | MidasLoot SKU Knowledge Graph | Naive Keyword Baseline | Delta |
| :--- | :---: | :---: | :---: |
| **Overall 6-Class Verdict Accuracy** | **100.00%** (1251/1251) | 30.06% (376/1251) | **+69.94 pts** |
| **Trap-Blocking Precision** | **100.00%** | 97.54% | **+2.46 pts** |
| **Trap-Blocking Recall** | **100.00%** | 24.21% | **+75.79 pts** |
| **Trap-Blocking F1 Score** | **100.00%** | 38.79% | **+61.21 pts** |
| **False Positive Rate (Valid Exact Matches Rejected)** | **0.00%** (0/268) | 2.24% (6/268) | **-2.24 pts** |
| **Accessory & Sibling Trap Precision** | **100.00%** | 49.18% | **+50.82 pts** |
| **5-Tier Condition Normalization Accuracy** | **100.00%** (1251/1251) | 71.86% (899/1251) | **+28.14 pts** |
| **Fake-MSRP Discount Trap Detection** | **100.00%** (88/88) | 0.00% (0/88) | **+100.00 pts** |

---

## 2. Per-Verdict Precision, Recall & F1 Breakdown

| Verdict Class | Expected | Predicted | Correct | Precision | Recall | F1 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `exact_match` | 268 | 268 | 268 | **100.00%** | **100.00%** | **100.00%** |
| `accessory_trap` | 245 | 245 | 245 | **100.00%** | **100.00%** | **100.00%** |
| `sibling_mismatch` | 256 | 256 | 256 | **100.00%** | **100.00%** | **100.00%** |
| `condition_trap` | 304 | 304 | 304 | **100.00%** | **100.00%** | **100.00%** |
| `bundle_mismatch` | 90 | 90 | 90 | **100.00%** | **100.00%** | **100.00%** |
| `cross_category_pollution` | 88 | 88 | 88 | **100.00%** | **100.00%** | **100.00%** |

---

## 3. Per-Category Breakdown (All 12 US Shopping Categories)

| Category | Cases | Correct | Accuracy | Trap Block Rate | Exact-Match False Rejects |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Coffee & Espresso (`coffee-espresso`) | 115 | 115/115 | **100.00%** | 100.00% | 0 |
| Vacuums & Floor Care (`vacuums-floor-care`) | 116 | 116/116 | **100.00%** | 100.00% | 0 |
| Kitchen Appliances (`kitchen-appliances`) | 117 | 117/117 | **100.00%** | 100.00% | 0 |
| Audio & Headphones (`audio-headphones`) | 120 | 120/120 | **100.00%** | 100.00% | 0 |
| TVs & Monitors (`tvs-monitors`) | 96 | 96/96 | **100.00%** | 100.00% | 0 |
| Laptops & Tablets (`laptops-tablets`) | 100 | 100/100 | **100.00%** | 100.00% | 0 |
| Power Tools & Batteries (`power-tools-batteries`) | 98 | 98/98 | **100.00%** | 100.00% | 0 |
| Smart Home & Security (`smart-home-security`) | 96 | 96/96 | **100.00%** | 100.00% | 0 |
| Cameras & Drones (`cameras-drones`) | 100 | 100/100 | **100.00%** | 100.00% | 0 |
| Fitness & Recovery (`fitness-recovery`) | 95 | 95/95 | **100.00%** | 100.00% | 0 |
| Lawn & Outdoor (`lawn-outdoor`) | 98 | 98/98 | **100.00%** | 100.00% | 0 |
| Office & Ergonomics (`office-ergonomics`) | 100 | 100/100 | **100.00%** | 100.00% | 0 |

---

## 4. Misclassifications Audit

Zero misclassifications across all 1,251 adversarial cases.

---

## 5. Reproducibility

Run the full offline benchmark locally in under 1 second (zero API keys, zero network calls):

```bash
node benchmark/runner.mjs
```

Benchmark your own AI shopping agent or custom SKU matcher:

```bash
node benchmark/runner.mjs --adapter ./my-matcher.mjs --no-write
```
