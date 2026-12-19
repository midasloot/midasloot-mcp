# Chrome Web Store Listing — MidasLoot — AI Money-Saving Butler

> Last Updated: 2026-12-20

## Store Listing

**Extension Name** [REQUIRED]
MidasLoot — AI Money-Saving Butler

**Short Description** [REQUIRED]
Open-source, ad-free shopping butler. Check if you need to buy new, estimate refurb savings, and verify real prices on demand.

**Detailed Description** [REQUIRED]
See exact copy-paste plain-text description in `STORE_LISTING.md` (Section 2). Written strictly from the user's benefit perspective with zero technical/API implementation jargon.

**Category** [REQUIRED]
Shopping

**Single Purpose** [REQUIRED]
Helps shoppers evaluate whether to buy new, estimate certified refurbished or open-box savings, and check independent prices on midasloot.com strictly on demand when they click the extension icon.

**Primary Language** [REQUIRED]
English (United States)

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | `store-assets/icons/icon-128.png` |
| Edge Store Icon [REQUIRED for Edge] | 300×300 PNG | ✅ Ready | `store-assets/icons/icon-300.png` |
| Screenshot 1 [REQUIRED] | 1280×800 PNG | ⬜ Capture before submit | Popup 4-Tier Ladder on Amazon/Best Buy page |
| Screenshot 2 [RECOMMENDED] | 1280×800 PNG | ⬜ Capture before submit | Tier 2 Refurb Estimator + Warranty Checklist |
| Screenshot 3 [RECOMMENDED] | 1280×800 PNG | ⬜ Capture before submit | Consumer Covenant & Zero-Evil Audit tabs |
| Small Promo Tile [RECOMMENDED] | 440×280 PNG | ⬜ Optional | Pure dark/ceramic brand tile |

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| `activeTab` | permissions | Temporarily reads the active tab's URL and title ONLY when the user explicitly clicks the MidasLoot toolbar icon, avoiding broad `<all_urls>` or persistent `tabs` access. |
| `storage` | permissions | Persists the user's lightweight local-only cooling-off reminder preference (`24`, `48`, or `72` hours) on-device. Never uses cloud sync and never stores browsing or price history. |
| `scripting` | optional_permissions | Requested ONLY when the user explicitly clicks "Scan Page Price" or "Pin Side Card on Page" to read visible product price on that tab or display a dismissible read-only summary card. |

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No

| Data Type | Collected? | Transmitted Off-Device? | Purpose | Shared with Third Parties? |
|-----------|-----------|------------------------|---------|---------------------------|
| Personally identifiable info | No | No | N/A | No |
| Health info | No | No | N/A | No |
| Financial info | No | No | N/A | No |
| Authentication info | No | No | N/A | No |
| Personal communications | No | No | N/A | No |
| Location | No | No | N/A | No |
| Web history | No | No | N/A | No |
| User activity | No | No | N/A | No |
| Website content | No (transient in-memory read on user click only) | No (only user-initiated new tab to midasloot.com on click) | Local refurb estimate & user-requested price check | No |

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL** [REQUIRED]
`https://midasloot.com/privacy` (canonical source in `store-assets/PRIVACY_POLICY.md`)

## Distribution

**Visibility**: Public  
**Regions**: All regions (US primary focus)

## Developer Info

**Publisher Name** [REQUIRED]
MidasLoot

**Contact Email** [REQUIRED]
`support@midasloot.com`

**Support URL / Email** [RECOMMENDED]
`https://github.com/midasloot/midasloot-mcp/issues` / `support@midasloot.com`

**Homepage URL** [RECOMMENDED]
`https://midasloot.com`

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 1.0.0 | 2026-12-20 | Initial Anti-Honey MV3 release for Chrome, Edge, and Firefox with 4-Tier Savings Butler Ladder, 10+ US retailer on-demand parser, Canonical Consumer Covenant, and reproducible builds. | Draft |

## Review Notes

### Known Issues / Limitations
- Restricted browser pages (`chrome://`, `about:`, Web Store pages) cannot be scanned by extensions; MidasLoot degrades gracefully and lets users type any product name and price manually.
- Packaging ZIP (`dist/midasloot-extension-chrome-v1.0.0.zip`) strictly excludes all tests, source maps, and store-assets docs.
