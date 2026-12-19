# 60-Second Independent Security & Anti-Cookie-Hijacking Audit Guide

Any security researcher, creator, or shopper can independently verify in **under 60 seconds** that the MidasLoot browser extension performs **zero cookie hijacking**, **zero background tracking**, and **zero Amazon compliance violations**.

---

## Step 1 (10 seconds): Inspect `manifest.json` Permissions

Open `extension/manifest.json` (Chrome/Edge) or `extension/manifest.firefox.json` (Firefox) and confirm:

1. `"permissions"` contains **ONLY** `["activeTab", "storage"]`.
2. `"optional_permissions"` contains **ONLY** `["scripting"]`.
3. There is **NO** `"cookies"`, **NO** `"webRequest"`, **NO** `"declarativeNetRequest"`, **NO** `"history"`, **NO** `"tabs"`, **NO** `"host_permissions"`, **NO** `"<all_urls>"`, and **NO** `"content_scripts"`.

Because the extension lacks `cookies`, `webRequest`, `host_permissions`, and `content_scripts`, **the browser sandbox itself makes passive browsing surveillance and silent checkout cookie-hijacking technically impossible**.

---

## Step 2 (15 seconds): Static Grep Across Built Bundles

Run a raw search across the unpacked production bundles (`extension/dist/chrome` and `extension/dist/firefox`):

```bash
grep -rnE "document\.cookie|chrome\.cookies|webRequest|storage\.sync|tabs\.onUpdated|webNavigation|sendBeacon|XMLHttpRequest|fetch\(|eval\(|new Function|innerHTML|/go/|skimlinks|sovrn" extension/dist/chrome extension/dist/firefox
```

**Expected output:** `0 matches` (excluding benign comments if any; zero executable code matches).

---

## Step 3 (15 seconds): Verify Reproducible Build Checksums

Rebuild the extension locally from open source and compare SHA-256 hashes against the release checksums:

```bash
node extension/build.mjs
cat extension/dist/SHA256SUMS.txt
```

Running `node extension/build.mjs` twice produces **bit-for-bit identical SHA-256 hashes** (fixed DOS epoch `1980-01-01 00:00:00`, sorted POSIX paths, deterministic DEFLATE compression, non-obfuscated readable JS).

---

## Step 4 (10 seconds): Run Automated Security & Compliance Test Suite

```bash
npx vitest run --config extension/vitest.config.ts
```

This runs automated assertions verifying:
- Minimal MV3 manifest permissions & real PNG icon dimensions (`manifest-audit.test.ts`)
- Zero cookie/webRequest/telemetry/fetch static scan + strict `https://midasloot.com` URL allowlist + storage key blocker (`zero-evil.test.ts`)
- 10+ US retailer DOM & URL parser fixtures (`detector.test.ts`)
- 4-Tier Savings Butler Ladder math + verbatim Canonical Consumer Covenant FTC wording (`ladder-covenant.test.ts`)
- Open-Core zero-leak & ZIP cleanliness check (`open-core-leak.test.ts`)

---

## Step 5 (10 seconds): Live Chrome DevTools Network & Cookie Verification

1. Load `extension/dist/chrome` unpacked in `chrome://extensions`.
2. Open any Amazon, Best Buy, or Walmart product page with DevTools -> **Network** and **Application -> Cookies** open.
3. Browse normally: observe **0 requests** and **0 cookie changes** from MidasLoot.
4. Click the MidasLoot toolbar icon: observe **0 network requests** on popup open and **0 cookie changes** on the merchant tab.
5. Click **"Verify Real Prices on MidasLoot"**: observe a single clean user-initiated new tab to `https://midasloot.com/?q=...&max_price=...` — leaving the merchant tab's cookies and creator attribution completely untouched.
