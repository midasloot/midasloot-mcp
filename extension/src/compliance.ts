/**
 * Zero-Evil Compliance & Guardrail Module for MidasLoot Browser Extension.
 *
 * Enforces:
 * 1. Outbound navigation & network allowlist strictly limited to https://midasloot.com
 * 2. Strict Anti-Cookie-Hijacking (zero cookie writes, zero merchant DOM link rewrites)
 * 3. Strict Amazon Compliance (no /go/ redirects, no hidden tags, no Amazon price history)
 * 4. Clean search query sanitization (removes retailer suffixes and noisy marketing clutter)
 */

export const MIDASLOOT_ORIGIN = "https://midasloot.com" as const;

export const ALLOWED_MIDASLOOT_PATH_PREFIXES = [
  "/",
  "/tools",
  "/install",
  "/disclosure",
  "/privacy",
  "/api/",
] as const;

export const ANTI_COOKIE_HIJACK_GUARANTEES = [
  "Minimal permissions only (activeTab + storage; optional on-demand scripting).",
  "Zero cookies permission, zero webRequest interception, zero background tracking.",
  "Never overwrites or hijacks creator or third-party affiliate cookies on merchant pages.",
  "Never rewrites merchant links or wraps Amazon URLs in redirect hops.",
  "Never stores browsing history or Amazon price history on-device or remotely.",
  "Zero network requests while browsing — connects to midasloot.com only when you click.",
] as const;

const AMAZON_HOST_RE = /(?:^|\.)amazon\.(?:com|ca|co\.uk|de|fr|it|es|co\.jp|com\.au)$/i;

const FORBIDDEN_REDIRECT_PATH_RE = /\/go(?:\/|$)/i;

const RETAILER_TITLE_SUFFIX_RE =
  /\s*(?:[-|:•–—]\s*(?:Amazon\.com|Amazon|Best Buy|Walmart\.com|Walmart|Target|The Home Depot|Home Depot|Costco Wholesale|Costco|eBay|REI Co-op|REI|B&H Photo Video|B&H Photo|Newegg\.com|Newegg|Shop Online)[^]*$)/i;

const RETAILER_TITLE_PREFIX_RE =
  /^(?:Amazon\.com\s*:\s*|Buy\s+|Shop\s+)/i;

const NOISE_BRACKETS_RE =
  /\[(?:deal|sale|save|free shipping|sponsored|ad|limited time)[^\]]*\]/gi;

/**
 * Checks whether a hostname belongs to Amazon.
 */
export function isAmazonHostname(hostname: string): boolean {
  return AMAZON_HOST_RE.test(hostname.trim().toLowerCase());
}

/**
 * Validates that an outbound URL is strictly on https://midasloot.com,
 * never uses /go/ redirect wrappers, and uses an allowlisted path.
 */
export function isAllowedMidasLootUrl(rawUrl: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return false;
  }

  if (parsed.protocol !== "https:") return false;
  if (parsed.origin !== MIDASLOOT_ORIGIN) return false;
  if (FORBIDDEN_REDIRECT_PATH_RE.test(parsed.pathname)) return false;

  if (parsed.pathname === "/") return true;
  return ALLOWED_MIDASLOOT_PATH_PREFIXES.some(
    (prefix) => prefix !== "/" && (parsed.pathname === prefix || parsed.pathname.startsWith(prefix)),
  );
}

/**
 * Asserts strict Amazon & Anti-Cookie-Hijacking compliance before any user-initiated navigation.
 * Throws if any URL attempts to wrap Amazon in /go/, inject tags, or leave midasloot.com.
 */
export function assertCompliantOutboundUrl(rawUrl: string): string {
  if (!isAllowedMidasLootUrl(rawUrl)) {
    throw new Error(`Blocked non-compliant outbound URL: must stay strictly on ${MIDASLOOT_ORIGIN} without /go/ redirects.`);
  }

  const parsed = new URL(rawUrl);
  // Never smuggle an Amazon tag parameter in extension URLs
  if (parsed.searchParams.has("tag") || parsed.searchParams.has("ascsubtag")) {
    throw new Error("Blocked URL containing prohibited affiliate tag parameter.");
  }

  return parsed.toString();
}

/**
 * Cleans a raw product title extracted from a retailer page into a concise,
 * high-signal search query suitable for MidasLoot's non-Google superset search.
 */
export function sanitizeSearchQuery(rawTitle: string): string {
  let q = rawTitle
    .replace(/\s+/g, " ")
    .replace(RETAILER_TITLE_PREFIX_RE, "")
    .replace(RETAILER_TITLE_SUFFIX_RE, "")
    .replace(NOISE_BRACKETS_RE, "")
    .replace(/[|•]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Cap at 110 chars at a word boundary so URLs remain clean and focused
  if (q.length > 110) {
    const cut = q.slice(0, 110);
    const lastSpace = cut.lastIndexOf(" ");
    q = (lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim();
  }

  return q;
}

/**
 * Builds the Tier 3 live MidasLoot non-Google First-Hand Superset check URL.
 * Triggered ONLY when the user explicitly clicks the Tier 3 button.
 */
export function buildMidasLootSearchUrl(rawQuery: string, maxPrice?: number | null): string {
  const cleanQuery = sanitizeSearchQuery(rawQuery);
  const url = new URL("/", MIDASLOOT_ORIGIN);
  if (cleanQuery.length > 0) {
    url.searchParams.set("q", cleanQuery);
  }
  if (typeof maxPrice === "number" && Number.isFinite(maxPrice) && maxPrice > 0) {
    url.searchParams.set("max_price", String(Math.ceil(maxPrice)));
  }
  return assertCompliantOutboundUrl(url.toString());
}

/**
 * Builds the MidasLoot interactive savings calculators URL (/tools).
 */
export function buildMidasLootToolsUrl(): string {
  return assertCompliantOutboundUrl(`${MIDASLOOT_ORIGIN}/tools`);
}

/**
 * Builds the Tier 4 Personal Agent / MCP installation bridge URL (/install).
 */
export function buildMidasLootInstallUrl(): string {
  return assertCompliantOutboundUrl(`${MIDASLOOT_ORIGIN}/install`);
}

/**
 * Builds the MidasLoot transparency / disclosure URL (/disclosure).
 */
export function buildMidasLootDisclosureUrl(): string {
  return assertCompliantOutboundUrl(`${MIDASLOOT_ORIGIN}/disclosure`);
}
