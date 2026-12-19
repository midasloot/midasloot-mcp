/**
 * Open Retail Product Condition & Refurbished Warranty Normalization (Zero-Dependency ESM)
 *
 * Canonical 5-tier taxonomy:
 *   - new
 *   - open_box
 *   - certified_refurbished
 *   - seller_refurbished
 *   - used_or_parts
 */

export const CONDITION_TIERS = Object.freeze([
  "new",
  "open_box",
  "certified_refurbished",
  "seller_refurbished",
  "used_or_parts",
]);

const VALID_SUBGRADES = new Set([
  "factory_sealed",
  "open_box_excellent",
  "open_box_good",
  "open_box_fair",
  "manufacturer_certified",
  "marketplace_certified",
  "seller_renewed",
  "used_like_new",
  "used_good",
  "used_acceptable",
  "for_parts_or_not_working",
  null,
]);

const VALID_ISSUERS = new Set([
  "manufacturer",
  "authorized_retailer",
  "marketplace_program",
  "third_party_seller",
  "none_or_unknown",
]);

/**
 * Normalize raw marketplace condition text and/or numeric codes (e.g. eBay IDs)
 * into a canonical 5-tier condition record with normalized warranty metadata.
 *
 * @param {{
 *   rawLabel?: string,
 *   sourceCode?: string | number | null,
 *   merchantName?: string,
 *   warrantyDays?: number | null
 * }} input
 */
export function normalizeCondition(input = {}) {
  const rawLabel = String(input.rawLabel ?? "").trim();
  const lower = rawLabel.toLowerCase();
  const code = input.sourceCode != null ? String(input.sourceCode).trim() : null;
  const merchant = String(input.merchantName ?? "").toLowerCase();
  const explicitDays =
    typeof input.warrantyDays === "number" && Number.isFinite(input.warrantyDays) && input.warrantyDays >= 0
      ? Math.round(input.warrantyDays)
      : null;

  // 1. Parts / broken / not working (must NEVER pass as a normal buyable unit)
  if (
    code === "7000" ||
    /\b(for\s+parts|not\s+working|broken|defective|salvage|untested|as[- ]?is\s+only|parts\s+only)\b/i.test(lower)
  ) {
    return {
      schemaVersion: "1.0.0",
      tier: "used_or_parts",
      subgrade: "for_parts_or_not_working",
      rawConditionLabel: rawLabel || "For parts or not working",
      sourceConditionCode: code,
      warranty: {
        issuer: "none_or_unknown",
        minWarrantyDays: explicitDays ?? 0,
        isManufacturerBacked: false,
      },
      isBuyableCompleteUnit: false,
      comparableToNewMsrp: false,
    };
  }

  // 2. Manufacturer / Official Certified Refurbished (eBay 2000, brand outlets, Apple Certified, etc.)
  if (
    code === "2000" ||
    /\b(manufacturer|factory|brand|apple|dyson|shark|breville|sony|bose|dell|lenovo)\s+(certified\s+)?refurbished\b/i.test(
      lower
    ) ||
    /\bcertified\s+refurbished\b/i.test(lower) ||
    /\bofficial\s+refurbished\b/i.test(lower) ||
    /\bmanufacturer\s+reconditioned\b/i.test(lower)
  ) {
    const isMarketplaceCert =
      code === "2000" && !/\b(manufacturer|factory|official|apple|dyson|shark|breville)\b/i.test(lower + " " + merchant);
    return {
      schemaVersion: "1.0.0",
      tier: "certified_refurbished",
      subgrade: isMarketplaceCert ? "marketplace_certified" : "manufacturer_certified",
      rawConditionLabel: rawLabel || "Certified Refurbished",
      sourceConditionCode: code,
      warranty: {
        issuer: isMarketplaceCert ? "marketplace_program" : "manufacturer",
        minWarrantyDays: explicitDays ?? (code === "2000" ? 730 : 365),
        isManufacturerBacked: !isMarketplaceCert,
      },
      isBuyableCompleteUnit: true,
      comparableToNewMsrp: false,
    };
  }

  // 3. Open-Box (eBay 1500, Best Buy Open-Box Excellent / Good / Fair, etc.)
  if (code === "1500" || /\bopen[- ]?box\b|\bnew\s*\(other\)|\bstore\s+return\b/i.test(lower)) {
    let subgrade = "open_box_good";
    if (/excellent|geek\s*squad\s*certified|like\s*new/i.test(lower)) subgrade = "open_box_excellent";
    else if (/fair|satisfactory|cosmetic/i.test(lower)) subgrade = "open_box_fair";

    const isAuthorized = /\b(best\s*buy|target|walmart|costco|b&h|micro\s*center|rei)\b/i.test(merchant + " " + lower);
    return {
      schemaVersion: "1.0.0",
      tier: "open_box",
      subgrade,
      rawConditionLabel: rawLabel || "Open-Box",
      sourceConditionCode: code,
      warranty: {
        issuer: isAuthorized ? "authorized_retailer" : "third_party_seller",
        minWarrantyDays: explicitDays ?? (isAuthorized ? 365 : 30),
        isManufacturerBacked: isAuthorized,
      },
      isBuyableCompleteUnit: true,
      comparableToNewMsrp: false,
    };
  }

  // 4. Seller Refurbished / Marketplace Renewed (eBay 2500 / 2010 / 2020 / 2030, Amazon Renewed, etc.)
  if (
    code === "2500" ||
    code === "2010" ||
    code === "2020" ||
    code === "2030" ||
    /\b(seller\s+refurbished|renewed|reconditioned|refurbished|restored)\b/i.test(lower)
  ) {
    const isMarketplaceProgram = /\b(amazon\s+renewed|walmart\s+restored|back\s*market)\b/i.test(
      lower + " " + merchant
    );
    return {
      schemaVersion: "1.0.0",
      tier: "seller_refurbished",
      subgrade: "seller_renewed",
      rawConditionLabel: rawLabel || "Seller Refurbished",
      sourceConditionCode: code,
      warranty: {
        issuer: isMarketplaceProgram ? "marketplace_program" : "third_party_seller",
        minWarrantyDays: explicitDays ?? (isMarketplaceProgram ? 90 : 30),
        isManufacturerBacked: false,
      },
      isBuyableCompleteUnit: true,
      comparableToNewMsrp: false,
    };
  }

  // 5. Used / Pre-Owned (eBay 3000 / 4000 / 5000 / 6000)
  if (
    code === "3000" ||
    code === "4000" ||
    code === "5000" ||
    code === "6000" ||
    /\b(used|pre[- ]?owned|second[- ]?hand|good\s+condition|acceptable)\b/i.test(lower)
  ) {
    let subgrade = "used_good";
    if (/like\s*new|mint|very\s*good/i.test(lower)) subgrade = "used_like_new";
    else if (/acceptable|fair|worn/i.test(lower)) subgrade = "used_acceptable";
    return {
      schemaVersion: "1.0.0",
      tier: "used_or_parts",
      subgrade,
      rawConditionLabel: rawLabel || "Used",
      sourceConditionCode: code,
      warranty: {
        issuer: "none_or_unknown",
        minWarrantyDays: explicitDays ?? 0,
        isManufacturerBacked: false,
      },
      isBuyableCompleteUnit: true,
      comparableToNewMsrp: false,
    };
  }

  // 6. Brand New (eBay 1000 or explicit new)
  if (code === "1000" || /\b(brand\s*new|new|sealed|unopened|factory\s*sealed)\b/i.test(lower) || !rawLabel) {
    return {
      schemaVersion: "1.0.0",
      tier: "new",
      subgrade: "factory_sealed",
      rawConditionLabel: rawLabel || "Brand New",
      sourceConditionCode: code,
      warranty: {
        issuer: "manufacturer",
        minWarrantyDays: explicitDays ?? 365,
        isManufacturerBacked: true,
      },
      isBuyableCompleteUnit: true,
      comparableToNewMsrp: true,
    };
  }

  // Conservative fallback: unknown condition -> used_or_parts so we never falsely label used stock as New
  return {
    schemaVersion: "1.0.0",
    tier: "used_or_parts",
    subgrade: "used_acceptable",
    rawConditionLabel: rawLabel,
    sourceConditionCode: code,
    warranty: {
      issuer: "none_or_unknown",
      minWarrantyDays: explicitDays ?? 0,
      isManufacturerBacked: false,
    },
    isBuyableCompleteUnit: true,
    comparableToNewMsrp: false,
  };
}

/**
 * Validate a condition record against condition-taxonomy.schema.json invariants.
 *
 * @param {unknown} record
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateConditionRecord(record) {
  const errors = [];
  if (!record || typeof record !== "object") {
    return { valid: false, errors: ["Record must be a non-null object"] };
  }
  const r = /** @type {Record<string, any>} */ (record);

  if (r.schemaVersion !== "1.0.0") {
    errors.push(`schemaVersion must be "1.0.0", got ${JSON.stringify(r.schemaVersion)}`);
  }
  if (!CONDITION_TIERS.includes(r.tier)) {
    errors.push(`tier must be one of ${CONDITION_TIERS.join(", ")}, got ${JSON.stringify(r.tier)}`);
  }
  if (r.subgrade !== undefined && !VALID_SUBGRADES.has(r.subgrade)) {
    errors.push(`invalid subgrade: ${JSON.stringify(r.subgrade)}`);
  }
  if (typeof r.isBuyableCompleteUnit !== "boolean") {
    errors.push("isBuyableCompleteUnit must be boolean");
  }
  if (typeof r.comparableToNewMsrp !== "boolean") {
    errors.push("comparableToNewMsrp must be boolean");
  }
  if (r.tier !== "new" && r.comparableToNewMsrp === true) {
    errors.push(`non-new tier (${r.tier}) cannot have comparableToNewMsrp=true`);
  }
  if (r.subgrade === "for_parts_or_not_working" && r.isBuyableCompleteUnit === true) {
    errors.push("for_parts_or_not_working must set isBuyableCompleteUnit=false");
  }

  if (!r.warranty || typeof r.warranty !== "object") {
    errors.push("warranty object is required");
  } else {
    if (!VALID_ISSUERS.has(r.warranty.issuer)) {
      errors.push(`invalid warranty.issuer: ${JSON.stringify(r.warranty.issuer)}`);
    }
    if (!Number.isInteger(r.warranty.minWarrantyDays) || r.warranty.minWarrantyDays < 0) {
      errors.push("warranty.minWarrantyDays must be a non-negative integer");
    }
    if (typeof r.warranty.isManufacturerBacked !== "boolean") {
      errors.push("warranty.isManufacturerBacked must be boolean");
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Detect misleading or fake MSRP anchor discounts:
 *   1. Cross-condition anchor inflation (comparing non-new listing against a brand-new MSRP).
 *   2. Inflated phantom list price (claimed MSRP > 1.8x observed peer median new price).
 *   3. Unsubstantiated historical discount claim (< 30 days of verified non-Amazon history).
 *   4. Recent pre-sale price hike (current price >= 30-day median despite claimed discount).
 *
 * @param {{
 *   listingPriceUsd: number,
 *   claimedListPriceUsd?: number | null,
 *   conditionTier: string,
 *   claimedListPriceIsNewMsrp?: boolean,
 *   peerNewMedianUsd?: number | null,
 *   verifiedHistoryDays?: number,
 *   median30dUsd?: number | null,
 *   claimsHistoricalDeal?: boolean
 * }} input
 */
export function detectFakeMsrpDiscount(input) {
  const flags = [];
  const price = Number(input.listingPriceUsd);
  const claimed = input.claimedListPriceUsd != null ? Number(input.claimedListPriceUsd) : null;
  const peerMedian = input.peerNewMedianUsd != null ? Number(input.peerNewMedianUsd) : null;
  const historyDays = Number(input.verifiedHistoryDays ?? 0);
  const median30d = input.median30dUsd != null ? Number(input.median30dUsd) : null;

  if (!Number.isFinite(price) || price <= 0) {
    return {
      isSuspicious: true,
      verdict: "invalid_price",
      flags: ["listingPriceUsd must be a positive finite number"],
      claimedDiscountPct: 0,
      honestDiscountPct: 0,
    };
  }

  const claimedDiscountPct =
    claimed && Number.isFinite(claimed) && claimed > price
      ? Math.round(((claimed - price) / claimed) * 1000) / 10
      : 0;

  // Rule 1: Cross-condition MSRP mismatch
  if (input.conditionTier !== "new" && claimed && claimed > price && input.claimedListPriceIsNewMsrp !== false) {
    flags.push("cross_condition_msrp_anchor");
  }

  // Rule 2: Phantom inflated MSRP vs observed peer new street price
  if (claimed && peerMedian && Number.isFinite(peerMedian) && peerMedian > 0 && claimed > peerMedian * 1.8) {
    flags.push("inflated_phantom_msrp");
  }

  // Rule 3: Historical fake-sale alert discipline (must have >= 30 days verified history)
  if (input.claimsHistoricalDeal && historyDays < 30) {
    flags.push("insufficient_30d_history_for_deal_claim");
  }

  // Rule 4: Verified 30-day fake sale (current price is at or above 30-day median)
  if (historyDays >= 30 && median30d && Number.isFinite(median30d) && median30d > 0 && claimed && claimed > price) {
    if (price >= median30d * 0.98) {
      flags.push("verified_30d_fake_discount");
    }
  }

  let referencePrice = null;
  if (historyDays >= 30 && median30d && Number.isFinite(median30d) && median30d > 0) {
    referencePrice = median30d;
  } else if (input.conditionTier === "new" && peerMedian && Number.isFinite(peerMedian) && peerMedian > 0) {
    referencePrice = peerMedian;
  }

  const honestDiscountPct =
    referencePrice && referencePrice > price
      ? Math.round(((referencePrice - price) / referencePrice) * 1000) / 10
      : 0;

  let verdict = "honest_or_unflagged";
  if (flags.includes("verified_30d_fake_discount")) verdict = "fake_discount_confirmed_30d";
  else if (flags.includes("cross_condition_msrp_anchor")) verdict = "misleading_cross_condition_anchor";
  else if (flags.includes("inflated_phantom_msrp")) verdict = "inflated_list_price";
  else if (flags.includes("insufficient_30d_history_for_deal_claim")) verdict = "unverified_history_claim";

  return {
    isSuspicious: flags.length > 0,
    verdict,
    flags,
    claimedDiscountPct,
    honestDiscountPct,
  };
}
