# Privacy Policy — MidasLoot Browser Extension

**Last Updated:** 2026-12-20  
**Applies To:** MidasLoot — AI Money-Saving Butler (Chrome, Microsoft Edge, and Firefox browser extension)  
**Public Policy URL:** `https://midasloot.com/privacy`  
**Contact:** `privacy@midasloot.com`

---

## 1. Plain-English Summary

MidasLoot is designed to collect **zero personal data and zero browsing history**.

- We do **not** run scripts in the background while you browse.
- We do **not** read, write, or modify browser cookies.
- We do **not** inject or overwrite affiliate cookies on merchant websites.
- We do **not** record or transmit your visited URLs, search history, or product views.
- We do **not** store or track Amazon product prices or price history.
- We do **not** use third-party analytics, telemetry, crash reporters, or ad trackers.

---

## 2. Data We Collect & Process

### A. Passive Browsing Data
**None.** When you browse the web, the extension performs zero network calls and zero background page reads.

### B. On-Demand Tab Inspection (Local Only)
When you explicitly click the MidasLoot toolbar icon, the extension temporarily reads the current tab's URL and page title in memory to identify the product you are viewing. If you optionally click **"Scan Page Price"** and grant the optional scripting permission, the extension reads the visible product title, listed price, and condition label from that single tab in memory to calculate refurbished/open-box savings estimates locally in your browser.

This information stays in temporary browser memory for that popup session and is **never** saved to disk, **never** synced to the cloud, and **never** transmitted to any server unless you explicitly click a button to open `midasloot.com`.

### C. User-Initiated Searches on `midasloot.com`
Only when you explicitly click **"Verify Real Prices on MidasLoot"**, **"Open Ownership & Repair Calculators"**, or **"Connect Personal Agent (MCP)"**, your browser opens a new tab to `https://midasloot.com` (for example, `https://midasloot.com/?q=<item>&max_price=<price>`). That search query is processed strictly to display live price results on `midasloot.com` and is never linked to a user profile or browsing history by this extension.

### D. Local-Only Extension Preferences
If you adjust your preferred cooling-off reminder (24, 48, or 72 hours), the extension stores that setting locally on your device using browser-local extension storage (`storage.local`). We do **not** use cloud-synced storage (`storage.sync`).

---

## 3. Data Sharing & Sale

- We **never** sell user data to third parties.
- We **never** share user data with advertisers, data brokers, or creditworthiness services.
- We **never** use third-party analytics SDKs inside the extension.

---

## 4. Browser Store Data Use Certification

This policy matches our Chrome Web Store, Microsoft Edge Add-ons, and Firefox Add-ons declarations:

- Personally identifiable information: **Not collected**
- Health information: **Not collected**
- Financial and payment information: **Not collected**
- Authentication information: **Not collected**
- Personal communications: **Not collected**
- Location: **Not collected**
- Web history: **Not collected**
- User activity: **Not collected**
- Website content: **Read transiently in local memory on explicit user click only; never collected, stored, or transmitted passively**

---

## 5. Data Retention & Deletion

Because the extension does not collect or store personal data or browsing history on any server, there is no remote profile to delete. To clear your local UI preference (cooling-off hours), simply uninstall the extension or clear extension storage in your browser settings.

---

## 6. Changes & Contact

If this privacy policy changes, the updated version will be published in our open-source repository and at `https://midasloot.com/privacy` before any corresponding extension update is released.

For privacy or security questions, contact `privacy@midasloot.com` or open an issue at `https://github.com/midasloot/midasloot-mcp`.
