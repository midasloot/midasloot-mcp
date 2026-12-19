# MidasLoot Browser Extension — Chrome Web Store & Microsoft Edge Add-ons Submission Pack

> **Version**: `1.0.0`  
> **Targets**: Chrome Web Store (Chromium MV3), Microsoft Edge Add-ons (Chromium MV3), Firefox Add-ons (AMO MV3)  
> **License**: MIT (100% Open-Source, Auditable)

---

## 1. Store Metadata

### Extension Name (34 / 75 chars)
```text
MidasLoot — AI Money-Saving Butler
```

### Short Description (126 / 132 chars)
```text
Open-source, ad-free shopping butler. Check if you need to buy new, estimate refurb savings, and verify real prices on demand.
```

### Category
- **Chrome Web Store**: `Shopping`
- **Microsoft Edge Add-ons**: `Shopping`
- **Primary Language**: `English (United States)`

### Single-Purpose Statement (For Store Review Team)
```text
Helps shoppers evaluate whether to buy new, estimate certified refurbished or open-box savings, and check independent prices on midasloot.com strictly on demand when they click the extension icon.
```

---

## 2. Full Store Description (Plain-Text Copy-Paste Ready)

```text
Make calmer, lower-cost shopping decisions before checkout—without ads, tracking, or affiliate cookie hijacking.

MidasLoot is an open-source, consumer-first shopping butler built for people who want honest answers instead of pop-up coupon spam. It never runs in the background, never watches your browsing history, and never overwrites creator or retailer affiliate cookies.

WHAT IT DOES (THE 4-TIER SAVINGS LADDER)
• Tier 1 — Zero-Cost Walk Away & Fix-First: Before you spend money, review category-specific repair, maintenance, and 72-hour cooling-off checks to confirm whether you actually need to buy new today.
• Tier 2 — Open-Box & Certified Refurb Estimator: Enter or scan the listed price to see typical 30%–45% certified refurbished and open-box target savings ranges, plus a practical warranty and return-window checklist.
• Tier 3 — Live Independent Price Check: With one click, open a clean new tab on midasloot.com to compare real delivered prices across independent non-Google sources, or open free total-cost and repair-vs-replace calculators.
• Tier 4 — Personal Agent Bridge: Connect the same ad-free shopping butler to Claude, ChatGPT, Codex, Cursor, or any MCP-compatible AI assistant.

SUPPORTED US STORES (ON-DEMAND ONLY)
Works on demand across Amazon, Best Buy, Walmart, Target, Home Depot, Costco, eBay, REI, B&H Photo, Newegg, and any standard online product page—or manually on any item you type in.

OUR CONSUMER COVENANT
MidasLoot is your independent AI money-saving butler—built strictly on the consumer's side:
• Free for users, forever. No paywalls, no user subscriptions.
• Lowest-cost need fulfillment first. Our #1 job is helping your AI solve your real need at the lowest possible cost—even if the best answer is fixing what you own or not buying at all.
• Zero merchant ads. Never paid to rank or steer. We never take advertising fees from brands or retailers and never sell sponsored placements or biased recommendations.
• Reinvesting for collective buyer power. When you do choose to buy, we earn transparent standard referral fees—and we commit to reinvesting the vast majority of our revenue (targeting up to 90% through our growth phase) back into keeping MidasLoot free, expanding independent price intelligence, and growing our user base so our collective scale forces merchants to offer our users better real deals.

BUILT TO BE AUDITED (ANTI-COOKIE-HIJACKING)
• Zero background browsing tracking and zero analytics calls.
• Never reads or writes cookies and never modifies links on store pages.
• Never tracks or stores Amazon price history.
• 100% open-source code with reproducible builds you can verify in 60 seconds.

HOW TO USE
1. Visit any product page (or open MidasLoot anywhere).
2. Click the MidasLoot icon in your toolbar.
3. Review the Tier 1 fix-first checklist and Tier 2 refurbished savings range.
4. Optionally click "Scan Page Price" to read the visible price on that tab, or enter any price manually.
5. Click "Verify Real Prices on MidasLoot" whenever you want a live price check in a new tab.

SUPPORT & SOURCE CODE
Website: https://midasloot.com
Support: support@midasloot.com
Source & Audit Guide: https://github.com/midasloot/midasloot-mcp
```

---

## 3. Permission Justifications (Copy-Paste into CWS / Edge Review Dashboard)

| Permission | Kind | Plain-English Justification |
|---|---|---|
| `activeTab` | Required `permissions` | Grants temporary, one-time access to the active tab's URL and page title ONLY when the user explicitly clicks the MidasLoot toolbar icon, so the popup can identify the current shopping page without requesting broad `<all_urls>` or persistent `tabs` permissions. |
| `storage` | Required `permissions` | Stores the user's lightweight local-only UI preferences (such as their preferred 24/48/72-hour cooling-off reminder) on-device. Never uses cloud sync, never stores browsing history, and never stores product or Amazon price history. |
| `scripting` | Optional `optional_permissions` | Requested ONLY if the user clicks "Scan Page Price" or "Pin Side Card on Page". Used strictly on the single active tab to read the visible product title/price on demand or render a dismissible read-only summary card. Never runs automatically on page load and never modifies merchant links or cookies. |
| *(None)* | `host_permissions` | None requested. Zero `<all_urls>`, zero merchant-domain host permissions, zero background content scripts. |

---

## 4. Store Graphics & Packaging Checklist

| Asset | Dimensions | File | Status |
|---|---|---|---|
| Extension Icon 16×16 | 16×16 PNG | `extension/store-assets/icons/icon-16.png` | Ready |
| Extension Icon 32×32 | 32×32 PNG | `extension/store-assets/icons/icon-32.png` | Ready |
| Extension Icon 48×48 | 48×48 PNG | `extension/store-assets/icons/icon-48.png` | Ready |
| Chrome Store Icon | 128×128 PNG | `extension/store-assets/icons/icon-128.png` | Ready |
| Edge Add-ons Store Icon | 300×300 PNG | `extension/store-assets/icons/icon-300.png` | Ready |
| Master Vector Source | 512×512 SVG | `extension/store-assets/icons/midasloot-mark.svg` | Ready |
| Chrome/Edge Upload ZIP | Deterministic ZIP | `extension/dist/midasloot-extension-chrome-v1.0.0.zip` | Ready |
| Firefox AMO Upload ZIP | Deterministic ZIP | `extension/dist/midasloot-extension-firefox-v1.0.0.zip` | Ready |
| Screenshots (1–3) | 1280×800 PNG | Capture from unpacked Chrome load before dashboard submit | Operator capture |
| Small Promo Tile (Optional) | 440×280 PNG | Capture / render before optional featured submission | Optional |
