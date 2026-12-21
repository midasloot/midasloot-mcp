# Free US Consumer Savings Templates (Google Sheets & Excel)

> **Open-Core Public Good · MIT License · Zero Ads · Zero Sign-Up Required**

Five clean, minimalist spreadsheet calculators built with **100% live Excel & Google Sheets formulas** (`SUM`, `SUMIF`, `COUNTIF`, `IF`, `AND`, `OR`, `ROUND`, `MAX`, `MIN`, `IFERROR`) — no macros, no add-ons, no paywalls, and no hardcoded outputs.

Every workbook uses standard financial modeling color conventions:
- **Blue-shaded cells (`#EFF6FF`)** = editable inputs you customize for your household.
- **White / slate / green cells** = live auto-updating formulas and verdicts.
- **Tab 2 (`Assumptions & Methodology`)** = transparent math explanations so you can audit every assumption.

---

## Included Templates

| # | Workbook File | What It Solves | Interactive Web Companion |
|---|---|---|---|
| **1** | [`01_US_Zombie_Subscription_Audit.xlsx`](./01_US_Zombie_Subscription_Audit.xlsx) | Audit monthly/annual subscriptions, compute true cost-per-use, auto-flag low-usage "zombie" bills, and model 5-year compounded opportunity cost. | [ISP Modem Rental vs. Buy](https://midasloot.com/tools/isp-modem-router-rental-vs-buy-calculator) |
| **2** | [`02_New_vs_Certified_Refurb_TCO_Comparator.xlsx`](./02_New_vs_Certified_Refurb_TCO_Comparator.xlsx) | Compare Brand-New vs. Manufacturer Certified Refurbished vs. Authorized Open-Box vs. 3rd-Party Seller Refurb over 3 years—including warranty-gap haircuts, non-OEM risk penalties, and consumables. | [Refurb Fake-Discount Checker](https://midasloot.com/tools/breville-espresso-refurb-fake-discount-checker) |
| **3** | [`03_Big_Ticket_4Tier_Purchase_Checklist.xlsx`](./03_Big_Ticket_4Tier_Purchase_Checklist.xlsx) | Apply the 4-Tier Minimum-Cost Ladder (`Keep/DIY` -> `Repair` -> `Certified Refurb` -> `Verified New`) plus a 72-hour cooling-off gate before any `$150–$1,500` purchase. | [All 232 Free Calculators](https://midasloot.com/tools) |
| **4** | [`04_Repair_vs_Replace_50Percent_Rule.xlsx`](./04_Repair_vs_Replace_50Percent_Rule.xlsx) | Evaluate appliance & tech repair quotes using failure-risk-adjusted annualized cost, the 50% cost ceiling, and break-even months vs. Certified Refurb and Brand New. | [Repair vs. Refurb Calculator](https://midasloot.com/tools/dyson-battery-repair-vs-refurb-calculator) |
| **5** | [`05_Rent_vs_Buy_Payback_Tracker.xlsx`](./05_Rent_vs_Buy_Payback_Tracker.xlsx) | Calculate exact break-even months and 3-year net savings for ISP modem/router rentals, cloud storage vs. NAS, daily cafe lattes vs. home espresso, and tool/software subscriptions. | [Cafe Latte vs. Home Espresso](https://midasloot.com/tools/cafe-latte-vs-home-espresso-payback-calculator) |

---

## How to Import into Google Sheets ("Make a Copy" Sharing Guide)

### For Personal Use (30 seconds)
1. Download any `.xlsx` file above.
2. Open [Google Drive](https://drive.google.com) and click **New -> File upload**.
3. Double-click the uploaded `.xlsx` file and choose **Open with Google Sheets**.
4. Click **File -> Save as Google Sheets** so it lives natively in your Drive.
5. Edit only the **blue-shaded input cells**—all KPI cards, verdicts, and payback formulas update live.

### For Creators / Community Sharing (Zero-Friction "Make a Copy" Link)
1. After saving as a native Google Sheet, click **Share -> General access -> Anyone with the link (Viewer)**.
2. Copy the sharing link, which ends in `/edit?usp=sharing`.
3. Replace `/edit?usp=sharing` with `/copy` — anyone who clicks that link gets their own private copy in Google Drive in one click without altering your master file.

---

## Regenerate & Verify Locally

Requires Python 3.10+ with `openpyxl`:

```bash
python public-goods/google-sheets-templates/generate_sheets_templates.py
python public-goods/google-sheets-templates/verify_sheets_templates.py
```

---

## Live Calculators & AI Money-Saving Butler

- **232 Free Interactive Web Calculators**: [https://midasloot.com/tools](https://midasloot.com/tools)
- **Add MidasLoot to Gemini / Web AI (Free, Zero Install Options)**: [https://midasloot.com/install#gemini](https://midasloot.com/install#gemini)

---

## Consumer Covenant

**MidasLoot is your independent AI money-saving butler—built strictly on the consumer's side:**

- **Free for users, forever.** No paywalls, no user subscriptions.
- **Lowest-cost need fulfillment first.** Our #1 job is helping your AI solve your real need at the lowest possible cost—even if the best answer is fixing what you own or not buying at all.
- **Zero merchant ads. Never paid to rank or steer.** We never take advertising fees from brands or retailers and never sell sponsored placements or biased recommendations.
- **Reinvesting for collective buyer power.** When you do choose to buy, we earn transparent standard referral fees—and we commit to reinvesting the vast majority of our revenue (targeting up to 90% through our growth phase) back into keeping MidasLoot free, expanding independent price intelligence, and growing our user base so our collective scale forces merchants to offer our users better real deals.

---

## License

MIT License — free to use, copy, translate, share on Pinterest/YouTube/Reddit, and adapt for personal finance communities.
