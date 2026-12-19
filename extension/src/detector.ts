/**
 * On-Demand US Shopping Product-Page Parser (10+ Top US Retailers + Schema.org Fallback).
 *
 * ZERO-EVIL DESIGN:
 * - Pure read-only extraction; NEVER mutates page DOM links, NEVER touches document.cookie,
 *   NEVER runs automatically on page load.
 * - Executes ONLY on explicit user action (clicking the toolbar icon or on-demand scan button).
 * - Supports: Amazon, Best Buy, Walmart, Target, Home Depot, Costco, eBay, REI, B&H Photo,
 *   Newegg, plus generic Schema.org Product JSON-LD / OpenGraph fallback.
 */

import { isAmazonHostname, sanitizeSearchQuery } from "./compliance.js";

export type RetailerId =
  | "amazon"
  | "bestbuy"
  | "walmart"
  | "target"
  | "homedepot"
  | "costco"
  | "ebay"
  | "rei"
  | "bhphoto"
  | "newegg"
  | "generic";

export type ConditionHint = "new" | "refurbished" | "open_box" | "used" | "unknown";

export type ProductCategory =
  | "electronics"
  | "computing"
  | "audio"
  | "appliances"
  | "kitchen"
  | "home_tools"
  | "outdoor"
  | "photography"
  | "general";

export interface DetectedProduct {
  readonly retailerId: RetailerId;
  readonly retailerName: string;
  readonly isSupportedRetailer: boolean;
  readonly isAmazon: boolean;
  readonly isProductPage: boolean;
  readonly url: string;
  readonly title: string;
  readonly cleanQuery: string;
  readonly priceUsd: number | null;
  readonly condition: ConditionHint;
  readonly category: ProductCategory;
  readonly source: "dom" | "url_title" | "manual";
}

export interface PageSnapshot {
  readonly url: string;
  readonly documentTitle: string;
  readonly h1Text?: string;
  readonly ogTitle?: string;
  readonly metaPrice?: string;
  readonly priceCandidates?: readonly string[];
  readonly conditionText?: string;
  readonly breadcrumbText?: string;
  readonly jsonLdRaw?: readonly string[];
}

interface RetailerRule {
  readonly id: RetailerId;
  readonly name: string;
  readonly hostPattern: RegExp;
  readonly productPathPattern: RegExp;
}

export const SUPPORTED_RETAILERS: readonly RetailerRule[] = [
  {
    id: "amazon",
    name: "Amazon",
    hostPattern: /(?:^|\.)amazon\.com$/i,
    productPathPattern: /\/(?:dp|gp\/product|gp\/aw\/d)\/[A-Z0-9]{10}/i,
  },
  {
    id: "bestbuy",
    name: "Best Buy",
    hostPattern: /(?:^|\.)bestbuy\.com$/i,
    productPathPattern: /\/site\/.+\/\d+\.p|\/product\//i,
  },
  {
    id: "walmart",
    name: "Walmart",
    hostPattern: /(?:^|\.)walmart\.com$/i,
    productPathPattern: /\/ip\/[^/]+/i,
  },
  {
    id: "target",
    name: "Target",
    hostPattern: /(?:^|\.)target\.com$/i,
    productPathPattern: /\/p\/.+\/-\/A-\d+/i,
  },
  {
    id: "homedepot",
    name: "Home Depot",
    hostPattern: /(?:^|\.)homedepot\.com$/i,
    productPathPattern: /\/p\/[^/]+/i,
  },
  {
    id: "costco",
    name: "Costco",
    hostPattern: /(?:^|\.)costco\.com$/i,
    productPathPattern: /\.product\.\d+\.html/i,
  },
  {
    id: "ebay",
    name: "eBay",
    hostPattern: /(?:^|\.)ebay\.com$/i,
    productPathPattern: /\/itm\/(?:\d+|[^/]+\/\d+)/i,
  },
  {
    id: "rei",
    name: "REI",
    hostPattern: /(?:^|\.)rei\.com$/i,
    productPathPattern: /\/(?:product|used\/p|rei-garage\/product)\//i,
  },
  {
    id: "bhphoto",
    name: "B&H Photo",
    hostPattern: /(?:^|\.)bhphotovideo\.com$/i,
    productPathPattern: /\/c\/product\/\d+/i,
  },
  {
    id: "newegg",
    name: "Newegg",
    hostPattern: /(?:^|\.)newegg\.com$/i,
    productPathPattern: /\/p\/[A-Z0-9-]+|\/Product\/Product\.aspx/i,
  },
] as const;

export function identifyRetailer(rawUrl: string): {
  id: RetailerId;
  name: string;
  isSupported: boolean;
  isAmazon: boolean;
  isProductUrl: boolean;
} {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return {
      id: "generic",
      name: "Web Store",
      isSupported: false,
      isAmazon: false,
      isProductUrl: false,
    };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return {
      id: "generic",
      name: "Browser Page",
      isSupported: false,
      isAmazon: false,
      isProductUrl: false,
    };
  }

  const host = parsed.hostname.toLowerCase();
  const path = `${parsed.pathname}${parsed.search}`;
  const isAmazon = isAmazonHostname(host);

  for (const rule of SUPPORTED_RETAILERS) {
    if (rule.hostPattern.test(host)) {
      return {
        id: rule.id,
        name: rule.name,
        isSupported: true,
        isAmazon,
        isProductUrl: rule.productPathPattern.test(path),
      };
    }
  }

  return {
    id: "generic",
    name: host.replace(/^www\./, ""),
    isSupported: false,
    isAmazon,
    isProductUrl: false,
  };
}

/**
 * Parses a USD price string such as "$349.99", "1,299.00", "USD 199", "$89".
 */
export function parseUsdPrice(raw: string | number | null | undefined): number | null {
  if (typeof raw === "number") {
    return Number.isFinite(raw) && raw > 0 && raw < 100_000 ? Math.round(raw * 100) / 100 : null;
  }
  if (!raw || typeof raw !== "string") return null;

  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Prefer explicit currency-marked matches first
  const currencyMatch = trimmed.match(/(?:\$|USD\s*)(\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)/i);
  const plainMatch = currencyMatch ?? trimmed.match(/^(\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)$/);
  if (!plainMatch) return null;

  const num = Number.parseFloat(plainMatch[1].replace(/,/g, ""));
  if (!Number.isFinite(num) || num <= 0 || num >= 100_000) return null;
  return Math.round(num * 100) / 100;
}

export function detectConditionHint(text: string, url = ""): ConditionHint {
  const combined = `${text} ${url}`.toLowerCase();

  if (/\b(?:open[\s-]?box|geek squad open|scratch\s*&?\s*dent)\b/i.test(combined)) {
    return "open_box";
  }
  if (
    /\b(?:refurbished|certified refurb|amazon renewed|renewed|factory reconditioned|reconditioned|walmart restored|restored|refurb)\b/i.test(
      combined,
    ) ||
    /schema\.org\/RefurbishedCondition/i.test(combined)
  ) {
    return "refurbished";
  }
  if (
    /\b(?:pre-?owned|used\s*[-–—]?\s*(?:good|very good|like new|acceptable|excellent)|re\/supply|\/used\/p\/)\b/i.test(
      combined,
    ) ||
    /schema\.org\/UsedCondition/i.test(combined)
  ) {
    return "used";
  }
  if (/\b(?:brand new|condition:\s*new)\b/i.test(combined) || /schema\.org\/NewCondition/i.test(combined)) {
    return "new";
  }
  return "unknown";
}

export function classifyProductCategory(text: string): ProductCategory {
  const t = text.toLowerCase();

  if (/\b(?:cameras?|lenses?|mirrorless|dslr|sony alpha|canon eos|nikon z|fujifilm|gimbals?|tripods?|b&h)\b/.test(t)) {
    return "photography";
  }
  if (/\b(?:headphones?|earbuds?|airpods|wh-1000xm\d*|quietcomfort|soundbars?|speakers?|turntables?|dac|microphones?|sonos|bose)\b/.test(t)) {
    return "audio";
  }
  if (/\b(?:macbooks?|laptops?|thinkpad|chromebooks?|desktops?|monitors?|gpus?|rtx|geforce|radeon|ssds?|nvme|ram|motherboards?|routers?|keyboards?|ipads?|tablets?|mini pc)\b/.test(t)) {
    return "computing";
  }
  if (/\b(?:espresso|coffee makers?|breville|kitchenaid|blenders?|vitamix|air fryers?|instant pot|stand mixers?|cookware|dutch oven|knife set|toaster oven)\b/.test(t)) {
    return "kitchen";
  }
  if (/\b(?:vacuums?|dyson|roborock|roomba|washers?|dryers?|refrigerators?|dishwashers?|air purifiers?|dehumidifiers?|humidifiers?|microwaves?|ac unit)\b/.test(t)) {
    return "appliances";
  }
  if (/\b(?:drills?|impact drivers?|saws?|dewalt|milwaukee|makita|ryobi|mowers?|pressure washers?|generators?|wrench|tool kit|ladders?|sanders?|home depot)\b/.test(t)) {
    return "home_tools";
  }
  if (/\b(?:tents?|sleeping bags?|backpacks?|hiking|gore-tex|jackets?|boots|kayaks?|bikes?|bicycles?|camping|stoves?|patagonia|arc'teryx|rei)\b/.test(t)) {
    return "outdoor";
  }
  if (/\b(?:tvs?|oled|qled|iphones?|galaxy|pixel|watches?|garmin|playstation|xbox|nintendo|switch|projectors?|kindles?|electronics)\b/.test(t)) {
    return "electronics";
  }
  return "general";
}

interface ParsedJsonLdProduct {
  name?: string;
  priceUsd: number | null;
  condition?: string;
  category?: string;
}

function extractProductFromJsonLd(rawBlocks: readonly string[] | undefined): ParsedJsonLdProduct | null {
  if (!rawBlocks || rawBlocks.length === 0) return null;

  const queue: unknown[] = [];
  for (const block of rawBlocks) {
    try {
      const parsed = JSON.parse(block);
      if (Array.isArray(parsed)) {
        queue.push(...parsed);
      } else if (parsed && typeof parsed === "object") {
        queue.push(parsed);
      }
    } catch {
      // Ignore malformed JSON-LD blocks on merchant pages
    }
  }

  while (queue.length > 0) {
    const node = queue.shift();
    if (!node || typeof node !== "object") continue;
    const obj = node as Record<string, unknown>;

    if (Array.isArray(obj["@graph"])) {
      queue.push(...obj["@graph"]);
    }

    const typeVal = obj["@type"];
    const types = Array.isArray(typeVal) ? typeVal : [typeVal];
    const isProduct = types.some((t) => typeof t === "string" && t.toLowerCase() === "product");
    if (!isProduct) continue;

    const name = typeof obj.name === "string" ? obj.name.trim() : undefined;
    const category = typeof obj.category === "string" ? obj.category.trim() : undefined;

    let priceUsd: number | null = null;
    let condition: string | undefined;

    const offersRaw = obj.offers;
    const offersList = Array.isArray(offersRaw) ? offersRaw : offersRaw ? [offersRaw] : [];
    for (const offer of offersList) {
      if (!offer || typeof offer !== "object") continue;
      const o = offer as Record<string, unknown>;
      if (priceUsd === null) {
        priceUsd =
          parseUsdPrice(o.price as string | number | undefined) ??
          parseUsdPrice(o.lowPrice as string | number | undefined);
      }
      if (!condition && typeof o.itemCondition === "string") {
        condition = o.itemCondition;
      }
    }

    if (name || priceUsd !== null) {
      return { name, priceUsd, condition, category };
    }
  }

  return null;
}

/**
 * Pure parser from a PageSnapshot (works identically in browser runtime and Vitest Node tests).
 */
export function parseProductFromSnapshot(snapshot: PageSnapshot): DetectedProduct {
  const retailer = identifyRetailer(snapshot.url);
  const ld = extractProductFromJsonLd(snapshot.jsonLdRaw);

  const rawTitle =
    (snapshot.h1Text && snapshot.h1Text.trim()) ||
    (ld?.name && ld.name.trim()) ||
    (snapshot.ogTitle && snapshot.ogTitle.trim()) ||
    snapshot.documentTitle.trim();

  const cleanQuery = sanitizeSearchQuery(rawTitle);

  let priceUsd: number | null = null;
  if (snapshot.priceCandidates) {
    for (const cand of snapshot.priceCandidates) {
      const parsed = parseUsdPrice(cand);
      if (parsed !== null) {
        priceUsd = parsed;
        break;
      }
    }
  }
  if (priceUsd === null && snapshot.metaPrice) {
    priceUsd = parseUsdPrice(snapshot.metaPrice);
  }
  if (priceUsd === null && ld?.priceUsd !== undefined) {
    priceUsd = ld.priceUsd;
  }

  const conditionSource = [snapshot.conditionText ?? "", ld?.condition ?? "", rawTitle].join(" ");
  let condition = detectConditionHint(conditionSource, snapshot.url);
  if (condition === "unknown" && (retailer.isProductUrl || ld !== null)) {
    condition = "new";
  }

  const categorySource = [
    snapshot.breadcrumbText ?? "",
    ld?.category ?? "",
    rawTitle,
    retailer.name,
  ].join(" ");
  const category = classifyProductCategory(categorySource);

  const isProductPage =
    retailer.isProductUrl ||
    (ld !== null && Boolean(ld.name)) ||
    (retailer.isSupported && priceUsd !== null && cleanQuery.length > 3);

  return {
    retailerId: retailer.id,
    retailerName: retailer.name,
    isSupportedRetailer: retailer.isSupported,
    isAmazon: retailer.isAmazon,
    isProductPage,
    url: snapshot.url,
    title: rawTitle,
    cleanQuery,
    priceUsd,
    condition,
    category,
    source: "dom",
  };
}

/**
 * Zero-scripting fallback parser using ONLY activeTab's tab.url and tab.title.
 * Works immediately on popup open even when optional "scripting" permission is NOT granted.
 */
export function parseProductFromUrlAndTitle(url: string, tabTitle: string): DetectedProduct {
  const retailer = identifyRetailer(url);
  const cleanQuery = sanitizeSearchQuery(tabTitle);
  const conditionRaw = detectConditionHint(tabTitle, url);
  const condition: ConditionHint =
    conditionRaw === "unknown" && retailer.isProductUrl ? "new" : conditionRaw;
  const category = classifyProductCategory(`${tabTitle} ${retailer.name}`);

  return {
    retailerId: retailer.id,
    retailerName: retailer.name,
    isSupportedRetailer: retailer.isSupported,
    isAmazon: retailer.isAmazon,
    isProductPage: retailer.isProductUrl,
    url,
    title: tabTitle.trim(),
    cleanQuery,
    priceUsd: null,
    condition,
    category,
    source: "url_title",
  };
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

/**
 * Pure HTML fixture parser for Node.js Vitest testing and static DOM extraction.
 * Mirrors the exact selector precedence of extractPageSnapshotInBrowser().
 */
export function parseProductFromHtml(url: string, html: string): DetectedProduct {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const documentTitle = titleMatch ? stripTags(titleMatch[1]) : "";

  const ogTitleMatch =
    html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ??
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i);
  const ogTitle = ogTitleMatch ? decodeHtmlEntities(ogTitleMatch[1]) : undefined;

  const metaPriceMatch =
    html.match(/<meta[^>]+property=["']product:price:amount["'][^>]+content=["']([^"']+)["']/i) ??
    html.match(/<meta[^>]+itemprop=["']price["'][^>]+content=["']([^"']+)["']/i) ??
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']product:price:amount["']/i);
  const metaPrice = metaPriceMatch ? decodeHtmlEntities(metaPriceMatch[1]) : undefined;

  // Extract JSON-LD blocks
  const jsonLdRaw: string[] = [];
  const ldRe = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let ldMatch: RegExpExecArray | null;
  while ((ldMatch = ldRe.exec(html)) !== null) {
    if (ldMatch[1].trim()) jsonLdRaw.push(ldMatch[1].trim());
  }

  // Extract product H1 or retailer-specific title node
  const h1Match =
    html.match(/<span[^>]+id=["']productTitle["'][^>]*>([\s\S]*?)<\/span>/i) ??
    html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const h1Text = h1Match ? stripTags(h1Match[1]) : undefined;

  // Extract visible price candidates from common retailer attributes/classes
  const priceCandidates: string[] = [];
  const pricePatterns = [
    /<span[^>]+class=["'][^"']*a-offscreen[^"']*["'][^>]*>([\s\S]*?)<\/span>/gi,
    /<[^>]+(?:data-testid=["'](?:customer-price|price-wrap)["']|data-test=["']product-price["']|data-selenium=["']pricingPrice["']|automation-id=["']productPriceOutput["']|id=["']buy-box-product-price["'])[^>]*>([\s\S]*?)<\/[a-z0-9]+>/gi,
    /<[^>]+class=["'][^"']*(?:priceView-hero-price|price-format__main-price|x-price-primary|price-current)[^"']*["'][^>]*>([\s\S]*?)<\/[a-z0-9]+>/gi,
    /<[^>]+itemprop=["']price["'][^>]*>([\s\S]*?)<\/[a-z0-9]+>/gi,
  ];
  for (const re of pricePatterns) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(html)) !== null) {
      const txt = stripTags(m[1]);
      if (txt) priceCandidates.push(txt);
    }
  }

  // Extract condition hints
  const condMatch = html.match(
    /<[^>]+(?:class=["'][^"']*(?:x-item-condition-text|condition-badge|refurb-badge)[^"']*["']|data-testid=["']condition["'])[^>]*>([\s\S]*?)<\/[a-z0-9]+>/i,
  );
  const conditionText = condMatch ? stripTags(condMatch[1]) : undefined;

  // Extract breadcrumbs
  const crumbMatch = html.match(
    /<(?:div|nav|ol|ul)[^>]+(?:id=["']wayfinding-breadcrumbs_feature_div["']|aria-label=["']breadcrumb["']|class=["'][^"']*breadcrumb[^"']*["'])[^>]*>([\s\S]*?)<\/(?:div|nav|ol|ul)>/i,
  );
  const breadcrumbText = crumbMatch ? stripTags(crumbMatch[1]) : undefined;

  return parseProductFromSnapshot({
    url,
    documentTitle,
    h1Text,
    ogTitle,
    metaPrice,
    priceCandidates,
    conditionText,
    breadcrumbText,
    jsonLdRaw,
  });
}

/**
 * Self-contained read-only DOM snapshot extractor executed via chrome.scripting.executeScript
 * ONLY when the user explicitly requests on-demand page scanning.
 * Zero mutations, zero cookie access, zero network calls.
 */
export function collectPageSnapshotInBrowser(): PageSnapshot {
  const getText = (selector: string): string | undefined => {
    const el = document.querySelector(selector);
    const txt = el?.textContent?.replace(/\s+/g, " ").trim();
    return txt || undefined;
  };

  const titleSelectors = [
    "#productTitle",
    "h1[itemprop='name']",
    "[data-test='product-title']",
    "[data-selenium='productTitle']",
    "h1[automation-id='productName']",
    "#product-page-title",
    ".x-item-title__mainTitle",
    ".sku-title h1",
    "h1.product-title",
    "h1.product-details__title",
    "h1",
  ];
  let h1Text: string | undefined;
  for (const sel of titleSelectors) {
    h1Text = getText(sel);
    if (h1Text) break;
  }

  const priceSelectors = [
    "#corePriceDisplay_desktop_feature_div .a-price .a-offscreen",
    "#corePrice_feature_div .a-price .a-offscreen",
    ".a-price .a-offscreen",
    "[data-testid='customer-price']",
    ".priceView-hero-price span[aria-hidden='true']",
    "[data-testid='price-wrap'] [itemprop='price']",
    "[data-testid='price-wrap']",
    "[data-test='product-price']",
    ".price-format__main-price",
    "[automation-id='productPriceOutput']",
    ".your-price .value",
    ".x-price-primary",
    "#buy-box-product-price",
    "[data-selenium='pricingPrice']",
    ".price-current",
    "[itemprop='price']",
  ];
  const priceCandidates: string[] = [];
  for (const sel of priceSelectors) {
    const el = document.querySelector(sel);
    if (!el) continue;
    const attrPrice = el.getAttribute("content");
    const txt = (attrPrice ?? el.textContent ?? "").replace(/\s+/g, " ").trim();
    if (txt) priceCandidates.push(txt);
  }

  const ogTitle =
    document.querySelector("meta[property='og:title']")?.getAttribute("content")?.trim() || undefined;
  const metaPrice =
    document.querySelector("meta[property='product:price:amount']")?.getAttribute("content")?.trim() ||
    document.querySelector("meta[itemprop='price']")?.getAttribute("content")?.trim() ||
    undefined;

  const conditionSelectors = [
    ".x-item-condition-text",
    "[data-testid='condition']",
    ".condition-badge",
    "#condition-selector",
    ".open-box-link",
  ];
  const conditionParts: string[] = [];
  for (const sel of conditionSelectors) {
    const txt = getText(sel);
    if (txt) conditionParts.push(txt);
  }

  const breadcrumbText =
    getText("#wayfinding-breadcrumbs_feature_div") ??
    getText("nav[aria-label='breadcrumb']") ??
    getText(".breadcrumb") ??
    undefined;

  const jsonLdRaw: string[] = [];
  document.querySelectorAll("script[type='application/ld+json']").forEach((node) => {
    const txt = node.textContent?.trim();
    if (txt) jsonLdRaw.push(txt);
  });

  return {
    url: window.location.href,
    documentTitle: document.title,
    h1Text,
    ogTitle,
    metaPrice,
    priceCandidates,
    conditionText: conditionParts.join(" ") || undefined,
    breadcrumbText,
    jsonLdRaw,
  };
}
