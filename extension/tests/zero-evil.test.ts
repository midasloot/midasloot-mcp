import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  assertCompliantOutboundUrl,
  buildMidasLootDisclosureUrl,
  buildMidasLootInstallUrl,
  buildMidasLootSearchUrl,
  buildMidasLootToolsUrl,
  isAllowedMidasLootUrl,
  isAmazonHostname,
} from "../src/compliance.js";
import { assertSafeStorageKey, loadPreferences, savePreferences } from "../src/storage.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const EXT_ROOT = join(__dirname, "..");

function collectSourceFiles(dir: string, acc: string[] = []): string[] {
  if (!existsSync(dir)) return acc;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      collectSourceFiles(full, acc);
    } else if (/\.(?:ts|js|html|css)$/i.test(entry)) {
      acc.push(full);
    }
  }
  return acc;
}

describe("Zero-Evil Anti-Cookie-Hijacking & Amazon Compliance Audit", () => {
  const srcFiles = collectSourceFiles(join(EXT_ROOT, "src"));
  const builtChromeFiles = collectSourceFiles(join(EXT_ROOT, "dist", "chrome"));
  const builtFirefoxFiles = collectSourceFiles(join(EXT_ROOT, "dist", "firefox"));
  const allCodeFiles = [...srcFiles, ...builtChromeFiles, ...builtFirefoxFiles];

  it("static audit: contains ZERO cookie access, ZERO webRequest interception, ZERO background fetch/telemetry", () => {
    expect(srcFiles.length).toBeGreaterThanOrEqual(8);

    const forbiddenPatterns: Array<{ label: string; re: RegExp }> = [
      { label: "document.cookie access", re: /\bdocument\.cookie\b/ },
      { label: "chrome.cookies / browser.cookies", re: /\b(?:chrome|browser)\.cookies\b/ },
      { label: "webRequest API", re: /\b(?:chrome|browser)\.webRequest\b/ },
      { label: "browsing history API", re: /\b(?:chrome|browser)\.history\b/ },
      { label: "cloud sync storage (must stay local-only)", re: /\bstorage\.sync\b/ },
      { label: "tabs.onUpdated background stalking", re: /\btabs\.onUpdated\b/ },
      { label: "webNavigation background stalking", re: /\bwebNavigation\b/ },
      { label: "eval() or new Function()", re: /\beval\s*\(|\bnew\s+Function\s*\(/ },
      { label: "innerHTML XSS sink", re: /\.innerHTML\s*=/ },
      { label: "network fetch/XHR/sendBeacon on browse", re: /\bfetch\s*\(|\bXMLHttpRequest\b|\bsendBeacon\s*\(/ },
      { label: "third-party affiliate redirector (Skimlinks/Sovrn)", re: /skimlinks\.com|viglink\.com|sovrn\.com/i },
      { label: "third-party analytics tracker", re: /google-analytics\.com|googletagmanager\.com|segment\.io|mixpanel\.com|posthog\.com|sentry\.io/i },
    ];

    for (const file of allCodeFiles) {
      const content = readFileSync(file, "utf8");
      // Strip single-line and block comments so compliance documentation comments don't false-trigger
      const codeOnly = content
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\/\/[^\n]*/g, "");

      for (const { label, re } of forbiddenPatterns) {
        expect(codeOnly, `Found forbidden "${label}" in ${file}`).not.toMatch(re);
      }
    }
  });

  it("runtime allowlist: restricts outbound URLs strictly to https://midasloot.com without /go/ redirects", () => {
    expect(isAllowedMidasLootUrl("https://midasloot.com/?q=dyson+v15&max_price=599")).toBe(true);
    expect(isAllowedMidasLootUrl("https://midasloot.com/tools")).toBe(true);
    expect(isAllowedMidasLootUrl("https://midasloot.com/install")).toBe(true);
    expect(isAllowedMidasLootUrl("https://midasloot.com/disclosure")).toBe(true);
    expect(isAllowedMidasLootUrl("https://midasloot.com/api/quote")).toBe(true);

    // Must block non-HTTPS, external domains, and /go/ redirect wrappers
    expect(isAllowedMidasLootUrl("http://midasloot.com/?q=test")).toBe(false);
    expect(isAllowedMidasLootUrl("https://midasloot.com/go/amazon")).toBe(false);
    expect(isAllowedMidasLootUrl("https://midasloot.com/go/bestbuy")).toBe(false);
    expect(isAllowedMidasLootUrl("https://www.amazon.com/dp/B09XS7JWHH?tag=evil-20")).toBe(false);
    expect(isAllowedMidasLootUrl("https://evil.example.com/?q=dyson")).toBe(false);
    expect(isAllowedMidasLootUrl("javascript:alert(1)")).toBe(false);
  });

  it("runtime Amazon compliance: rejects /go/ wrapping and affiliate tag smuggling", () => {
    expect(isAmazonHostname("www.amazon.com")).toBe(true);
    expect(isAmazonHostname("smile.amazon.com")).toBe(true);
    expect(isAmazonHostname("amazon.com")).toBe(true);
    expect(isAmazonHostname("www.bestbuy.com")).toBe(false);

    expect(() => assertCompliantOutboundUrl("https://midasloot.com/go/B09XS7JWHH")).toThrow();
    expect(() => assertCompliantOutboundUrl("https://midasloot.com/?q=sony&tag=fake-20")).toThrow();
    expect(() => assertCompliantOutboundUrl("https://midasloot.com/?q=sony&ascsubtag=123")).toThrow();

    const searchUrl = buildMidasLootSearchUrl("Sony WH-1000XM5 Wireless Headphones - Amazon.com", 329.99);
    expect(searchUrl).toBe("https://midasloot.com/?q=Sony+WH-1000XM5+Wireless+Headphones&max_price=330");
    expect(searchUrl).not.toContain("/go/");
    expect(searchUrl).not.toContain("tag=");

    expect(buildMidasLootToolsUrl()).toBe("https://midasloot.com/tools");
    expect(buildMidasLootInstallUrl()).toBe("https://midasloot.com/install");
    expect(buildMidasLootDisclosureUrl()).toBe("https://midasloot.com/disclosure");
  });

  it("runtime storage guardrail: blocks storing Amazon prices, price history, or browsing URLs", async () => {
    const forbiddenKeys = [
      "amazonPrice",
      "price_history",
      "priceHistory",
      "visitedUrls",
      "browsingHistory",
      "asinCache",
      "affiliateCookie",
      "telemetrySessionId",
    ];
    for (const key of forbiddenKeys) {
      expect(() => assertSafeStorageKey(key)).toThrow();
    }

    // Valid local-only UI preference works with an in-memory mock storage area
    const mem = new Map<string, unknown>();
    const mockArea = {
      async get(keys: string[]) {
        const out: Record<string, unknown> = {};
        for (const k of keys) out[k] = mem.get(k);
        return out;
      },
      async set(items: Record<string, unknown>) {
        for (const [k, v] of Object.entries(items)) mem.set(k, v);
      },
    };

    const updated = await savePreferences({ coolingOffHours: 48 }, mockArea);
    expect(updated.coolingOffHours).toBe(48);
    const loaded = await loadPreferences(mockArea);
    expect(loaded.coolingOffHours).toBe(48);
    expect(mem.size).toBe(1);
  });
});
