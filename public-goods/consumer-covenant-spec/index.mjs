/**
 * Reference Validator for the Open Consumer Covenant Specification (v1.0.0)
 *
 * Allows agent frameworks, registries, and browser extensions to programmatically
 * verify whether a shopping agent or MCP server satisfies strict consumer-alignment
 * invariants (zero merchant ads, zero creator cookie hijacking, FTC-safe disclosure,
 * non-cloaked Amazon links, and honest >=30-day fake-discount history).
 */

export const REQUIRED_COMMITMENT_IDS = Object.freeze([
  "free_forever",
  "lowest_cost_first",
  "zero_merchant_ads",
  "collective_buyer_power",
]);

const UNSAFE_RIGID_REINVESTMENT_RE = /\b(?:90%\s+forever|guaranteed\s+90%|100%\s+reinvest)\b/i;

/**
 * Validate a Consumer Covenant JSON manifest against spec v1.0.0 invariants.
 *
 * @param {unknown} doc
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateConsumerCovenant(doc) {
  const errors = [];
  if (!doc || typeof doc !== "object") {
    return { valid: false, errors: ["Covenant manifest must be a non-null JSON object"] };
  }

  const d = /** @type {Record<string, any>} */ (doc);

  if (d.specVersion !== "1.0.0") {
    errors.push(`specVersion must be "1.0.0", got ${JSON.stringify(d.specVersion)}`);
  }
  if (typeof d.agentName !== "string" || !d.agentName.trim()) {
    errors.push("agentName must be a non-empty string");
  }
  if (typeof d.homepage !== "string" || !/^https:\/\/[^/\s]+/.test(d.homepage)) {
    errors.push("homepage must be a valid https:// URL");
  }
  if (typeof d.headline !== "string" || !d.headline.trim()) {
    errors.push("headline must be a non-empty string");
  }

  // Commitments check
  if (!Array.isArray(d.commitments) || d.commitments.length < 4) {
    errors.push("commitments must be an array with at least 4 commitments");
  } else {
    const seen = new Set();
    for (const c of d.commitments) {
      if (!c || typeof c !== "object") {
        errors.push("every commitment must be an object");
        continue;
      }
      if (typeof c.id !== "string" || !REQUIRED_COMMITMENT_IDS.includes(c.id)) {
        errors.push(`invalid commitment id: ${JSON.stringify(c.id)}`);
      } else {
        seen.add(c.id);
      }
      if (typeof c.label !== "string" || !c.label.trim()) {
        errors.push(`commitment ${c.id} missing non-empty label`);
      }
      if (typeof c.detail !== "string" || !c.detail.trim()) {
        errors.push(`commitment ${c.id} missing non-empty detail`);
      } else if (UNSAFE_RIGID_REINVESTMENT_RE.test(c.detail)) {
        errors.push(`commitment ${c.id} uses legally unsafe rigid percentage phrasing`);
      }
    }
    for (const reqId of REQUIRED_COMMITMENT_IDS) {
      if (!seen.has(reqId)) {
        errors.push(`missing required commitment id: ${reqId}`);
      }
    }

    const buyerPower = d.commitments.find((c) => c && c.id === "collective_buyer_power");
    if (
      buyerPower &&
      typeof buyerPower.detail === "string" &&
      buyerPower.detail.includes("90%") &&
      !buyerPower.detail.includes("targeting up to 90% through our growth phase")
    ) {
      errors.push(
        'collective_buyer_power mentioning 90% must use FTC-safe phrasing: "targeting up to 90% through our growth phase"'
      );
    }
  }

  // Technical guarantees check
  const g = d.technicalGuarantees;
  if (!g || typeof g !== "object") {
    errors.push("technicalGuarantees object is required");
  } else {
    if (g.freeForUsersForever !== true) errors.push("freeForUsersForever must be true");
    if (g.acceptsMerchantAds !== false) errors.push("acceptsMerchantAds must be false");
    if (g.sellsSponsoredPlacements !== false) errors.push("sellsSponsoredPlacements must be false");
    if (g.hijacksCreatorAffiliateCookies !== false) {
      errors.push("hijacksCreatorAffiliateCookies must be false");
    }
    if (g.sellsUserBrowsingData !== false) errors.push("sellsUserBrowsingData must be false");
    if (g.cloaksAmazonLinks !== false) errors.push("cloaksAmazonLinks must be false");
    if (g.storesAmazonLongTermPriceHistory !== false) {
      errors.push("storesAmazonLongTermPriceHistory must be false");
    }
    if (!Number.isInteger(g.minimumDaysForFakeDiscountAlert) || g.minimumDaysForFakeDiscountAlert < 30) {
      errors.push("minimumDaysForFakeDiscountAlert must be an integer >= 30");
    }
  }

  // Disclosures check
  const disc = d.disclosures;
  if (!disc || typeof disc !== "object") {
    errors.push("disclosures object is required");
  } else {
    if (typeof disc.amazonAssociatesRequired !== "boolean") {
      errors.push("disclosures.amazonAssociatesRequired must be boolean");
    }
    if (
      disc.amazonAssociatesRequired &&
      disc.amazonAssociatesStatement !== "As an Amazon Associate I earn from qualifying purchases."
    ) {
      errors.push(
        'disclosures.amazonAssociatesStatement must match exact Amazon required disclosure when amazonAssociatesRequired=true'
      );
    }
    if (typeof disc.ftcTransparentReferralDisclosure !== "string" || !disc.ftcTransparentReferralDisclosure.trim()) {
      errors.push("disclosures.ftcTransparentReferralDisclosure must be non-empty");
    }
  }

  return { valid: errors.length === 0, errors };
}
