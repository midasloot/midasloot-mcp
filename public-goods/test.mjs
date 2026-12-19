#!/usr/bin/env node
/**
 * Automated Verification & Unit Test Suite for Open Consumer Truth Public Goods.
 *
 * Zero external dependencies — runs directly on Node.js ESM (`node public-goods/test.mjs`).
 */

import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import {
  CONDITION_TIERS,
  detectFakeMsrpDiscount,
  normalizeCondition,
  validateConditionRecord,
} from "./condition-taxonomy/index.mjs";
import {
  calculateTotalCostOfOwnership,
  evaluateRefurbishedValue,
  evaluateRentVsBuy,
  evaluateRepairVsReplace,
} from "./tco-formulas/index.mjs";
import {
  REQUIRED_COMMITMENT_IDS,
  validateConsumerCovenant,
} from "./consumer-covenant-spec/index.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
  } catch (err) {
    failed++;
    console.error(`❌ FAIL: ${name}`);
    console.error("  ", err instanceof Error ? err.message : String(err));
  }
}

function collectFiles(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === ".git" || entry === "node_modules") continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) collectFiles(full, acc);
    else acc.push(full);
  }
  return acc;
}

// --- 1. JSON Schema Structural Integrity ---
test("condition-taxonomy.schema.json parses and defines all 5 canonical tiers", () => {
  const schema = JSON.parse(
    readFileSync(join(__dirname, "condition-taxonomy", "condition-taxonomy.schema.json"), "utf8")
  );
  assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
  assert.deepEqual(schema.properties.tier.enum, [...CONDITION_TIERS]);
  assert.equal(schema.properties.tier.enum.length, 5);
});

test("consumer-covenant.schema.json parses and enforces zero-ad & non-hijack consts", () => {
  const schema = JSON.parse(
    readFileSync(join(__dirname, "consumer-covenant-spec", "consumer-covenant.schema.json"), "utf8")
  );
  assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
  const tg = schema.properties.technicalGuarantees.properties;
  assert.equal(tg.freeForUsersForever.const, true);
  assert.equal(tg.acceptsMerchantAds.const, false);
  assert.equal(tg.sellsSponsoredPlacements.const, false);
  assert.equal(tg.hijacksCreatorAffiliateCookies.const, false);
  assert.equal(tg.cloaksAmazonLinks.const, false);
  assert.equal(tg.minimumDaysForFakeDiscountAlert.minimum, 30);
});

// --- 2. Condition Taxonomy Normalization & Validation ---
test("normalizeCondition maps eBay 1000 / Brand New accurately", () => {
  const rec = normalizeCondition({ rawLabel: "Brand New", sourceCode: 1000 });
  assert.equal(rec.tier, "new");
  assert.equal(rec.comparableToNewMsrp, true);
  assert.equal(rec.isBuyableCompleteUnit, true);
  assert.equal(rec.warranty.isManufacturerBacked, true);
  assert.equal(validateConditionRecord(rec).valid, true);
});

test("normalizeCondition maps Best Buy Open-Box Excellent to open_box", () => {
  const rec = normalizeCondition({
    rawLabel: "Open-Box Excellent - Geek Squad Certified",
    merchantName: "Best Buy",
  });
  assert.equal(rec.tier, "open_box");
  assert.equal(rec.subgrade, "open_box_excellent");
  assert.equal(rec.comparableToNewMsrp, false);
  assert.equal(rec.warranty.issuer, "authorized_retailer");
  assert.equal(validateConditionRecord(rec).valid, true);
});

test("normalizeCondition maps eBay 2000 Certified Refurbished to certified_refurbished with 730d baseline", () => {
  const rec = normalizeCondition({ rawLabel: "Certified - Refurbished", sourceCode: "2000" });
  assert.equal(rec.tier, "certified_refurbished");
  assert.equal(rec.warranty.minWarrantyDays, 730);
  assert.equal(rec.comparableToNewMsrp, false);
  assert.equal(validateConditionRecord(rec).valid, true);
});

test("normalizeCondition maps Amazon Renewed to seller_refurbished", () => {
  const rec = normalizeCondition({ rawLabel: "Amazon Renewed", merchantName: "Amazon" });
  assert.equal(rec.tier, "seller_refurbished");
  assert.equal(rec.warranty.issuer, "marketplace_program");
  assert.equal(rec.warranty.minWarrantyDays, 90);
  assert.equal(validateConditionRecord(rec).valid, true);
});

test("normalizeCondition marks eBay 7000 / For Parts as non-buyable", () => {
  const rec = normalizeCondition({ rawLabel: "For parts or not working", sourceCode: "7000" });
  assert.equal(rec.tier, "used_or_parts");
  assert.equal(rec.subgrade, "for_parts_or_not_working");
  assert.equal(rec.isBuyableCompleteUnit, false);
  assert.equal(rec.comparableToNewMsrp, false);
  assert.equal(validateConditionRecord(rec).valid, true);
});

test("validateConditionRecord rejects non-new record falsely claiming comparableToNewMsrp=true", () => {
  const bad = normalizeCondition({ rawLabel: "Certified Refurbished", sourceCode: "2000" });
  bad.comparableToNewMsrp = true;
  const res = validateConditionRecord(bad);
  assert.equal(res.valid, false);
  assert.ok(res.errors.some((e) => e.includes("comparableToNewMsrp")));
});

// --- 3. Fake MSRP Discount Detector ---
test("detectFakeMsrpDiscount catches cross-condition MSRP anchoring", () => {
  const res = detectFakeMsrpDiscount({
    listingPriceUsd: 349,
    claimedListPriceUsd: 699,
    conditionTier: "certified_refurbished",
    peerNewMedianUsd: 549,
  });
  assert.equal(res.isSuspicious, true);
  assert.equal(res.verdict, "misleading_cross_condition_anchor");
  assert.ok(res.flags.includes("cross_condition_msrp_anchor"));
});

test("detectFakeMsrpDiscount catches verified 30-day fake sale", () => {
  const res = detectFakeMsrpDiscount({
    listingPriceUsd: 299,
    claimedListPriceUsd: 399,
    conditionTier: "new",
    verifiedHistoryDays: 45,
    median30dUsd: 299,
    claimsHistoricalDeal: true,
  });
  assert.equal(res.isSuspicious, true);
  assert.equal(res.verdict, "fake_discount_confirmed_30d");
  assert.equal(res.honestDiscountPct, 0);
});

test("detectFakeMsrpDiscount flags premature historical deal claim (<30d history)", () => {
  const res = detectFakeMsrpDiscount({
    listingPriceUsd: 249,
    claimedListPriceUsd: 299,
    conditionTier: "new",
    verifiedHistoryDays: 12,
    claimsHistoricalDeal: true,
  });
  assert.equal(res.isSuspicious, true);
  assert.ok(res.flags.includes("insufficient_30d_history_for_deal_claim"));
});

test("detectFakeMsrpDiscount passes genuine verified new discount", () => {
  const res = detectFakeMsrpDiscount({
    listingPriceUsd: 229,
    claimedListPriceUsd: 299,
    conditionTier: "new",
    peerNewMedianUsd: 299,
    verifiedHistoryDays: 60,
    median30dUsd: 289,
    claimsHistoricalDeal: true,
  });
  assert.equal(res.isSuspicious, false);
  assert.equal(res.verdict, "honest_or_unflagged");
  assert.ok(res.honestDiscountPct > 20);
});

// --- 4. TCO & Repair-vs-Replace Formulas ---
test("calculateTotalCostOfOwnership computes accurate 3-year pod coffee maker TCO", () => {
  const tco = calculateTotalCostOfOwnership({
    upfrontPriceUsd: 120,
    mandatoryAccessoriesUsd: 20,
    annualConsumablesUsd: 260,
    annualEnergyUsd: 10,
    annualMaintenanceUsd: 10,
    ownershipYears: 3,
    usesPerYear: 365,
    salvageValueUsd: 20,
  });
  // Gross = 120 + 20 + (280 * 3) = 980; Net = 960
  assert.equal(tco.totalCostUsd, 960);
  assert.equal(tco.annualizedCostUsd, 320);
  assert.equal(tco.costPerUseUsd, 0.88);
  assert.ok(tco.consumableSharePct > 79);
  assert.ok(Number.isFinite(tco.totalCostUsd));
});

test("calculateTotalCostOfOwnership guards against NaN and negative inputs", () => {
  const tco = calculateTotalCostOfOwnership({
    upfrontPriceUsd: Number.NaN,
    ownershipYears: -5,
    usesPerYear: 0,
  });
  assert.equal(tco.totalCostUsd, 0);
  assert.equal(tco.costPerUseUsd, null);
  assert.ok(Number.isFinite(tco.annualizedCostUsd));
});

test("evaluateRepairVsReplace recommends Tier 2 repair for low-cost battery swap", () => {
  const res = evaluateRepairVsReplace({
    repairCostUsd: 65,
    repairExtendedYears: 2.5,
    repairFailureRiskPct: 10,
    newPriceUsd: 549,
    newExpectedYears: 6,
    refurbPriceUsd: 349,
  });
  assert.equal(res.recommendedTier, "tier_2_repair");
  assert.equal(res.savingsVsNewUsd, 484);
  assert.ok(res.annualizedComparison.repairUsdPerYear < res.annualizedComparison.newUsdPerYear);
});

test("evaluateRepairVsReplace recommends Tier 3 Certified Refurbished when repair is overpriced", () => {
  const res = evaluateRepairVsReplace({
    repairCostUsd: 320,
    repairExtendedYears: 1.5,
    repairFailureRiskPct: 25,
    newPriceUsd: 599,
    newExpectedYears: 5,
    refurbPriceUsd: 369,
    refurbExpectedYears: 4.5,
  });
  assert.equal(res.recommendedTier, "tier_3_certified_refurbished");
});

test("evaluateRentVsBuy detects fast break-even for ISP router buyout", () => {
  const res = evaluateRentVsBuy({
    monthlyFeeUsd: 15,
    buyoutPriceUsd: 120,
    horizonMonths: 36,
  });
  assert.equal(res.breakEvenMonths, 8);
  assert.equal(res.netSavingsOverHorizonUsd, 420);
  assert.equal(res.recommendation, "buy_new");
});

test("evaluateRefurbishedValue rewards manufacturer-backed 35% discount and penalizes weak 10% seller refurb", () => {
  const good = evaluateRefurbishedValue({
    newPriceUsd: 600,
    refurbPriceUsd: 390,
    newWarrantyDays: 365,
    refurbWarrantyDays: 365,
    isManufacturerBacked: true,
  });
  assert.equal(good.verdict, "strong_buy_refurb");
  assert.equal(good.effectiveDiscountPct, 35);

  const weak = evaluateRefurbishedValue({
    newPriceUsd: 600,
    refurbPriceUsd: 540,
    newWarrantyDays: 365,
    refurbWarrantyDays: 30,
    isManufacturerBacked: false,
  });
  assert.equal(weak.verdict, "buy_new_instead");
});

// --- 5. Consumer Covenant Spec Validator ---
test("midasloot.covenant.json passes validateConsumerCovenant with canonical FTC phrasing", () => {
  const manifest = JSON.parse(
    readFileSync(join(__dirname, "consumer-covenant-spec", "midasloot.covenant.json"), "utf8")
  );
  const res = validateConsumerCovenant(manifest);
  assert.equal(res.valid, true, res.errors.join("; "));
  assert.equal(manifest.commitments.length, REQUIRED_COMMITMENT_IDS.length);
  const buyerPower = manifest.commitments.find((c) => c.id === "collective_buyer_power");
  assert.ok(buyerPower.detail.includes("targeting up to 90% through our growth phase"));
});

test("validateConsumerCovenant rejects ad-funded / cookie-hijacking / rigid-FTC manifests", () => {
  const manifest = JSON.parse(
    readFileSync(join(__dirname, "consumer-covenant-spec", "midasloot.covenant.json"), "utf8")
  );
  manifest.technicalGuarantees.acceptsMerchantAds = true;
  manifest.technicalGuarantees.hijacksCreatorAffiliateCookies = true;
  manifest.technicalGuarantees.minimumDaysForFakeDiscountAlert = 7;
  manifest.commitments[3].detail = "We reinvest 90% forever unconditionally.";

  const res = validateConsumerCovenant(manifest);
  assert.equal(res.valid, false);
  assert.ok(res.errors.some((e) => e.includes("acceptsMerchantAds")));
  assert.ok(res.errors.some((e) => e.includes("hijacksCreatorAffiliateCookies")));
  assert.ok(res.errors.some((e) => e.includes("minimumDaysForFakeDiscountAlert")));
  assert.ok(res.errors.some((e) => e.includes("rigid percentage")));
});

// --- 6. Zero-Leak Public Hygiene Audit ---
test("public-goods files contain zero credentials, local paths, or unauthorized emails", () => {
  const files = collectFiles(__dirname);
  const emailRe = /\b[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g;
  const allowedDomains = new Set(["midasloot.com", "example.com", "example.org"]);
  const prefixes = [
    ["gh", "o_"].join(""),
    ["gh", "p_"].join(""),
    ["github", "_pat_"].join(""),
    ["sk", "-proj-"].join(""),
    ["sk", "-ant-"].join(""),
    ["AK", "IA"].join(""),
  ];
  const pemPattern = ["-----BEGIN ", "[A-Z ]*", "PRIVATE KEY-----"].join("");
  const secretRe = new RegExp(
    `\\b(?:${prefixes.join("|")})[A-Za-z0-9_-]{16,}\\b|${pemPattern}|[A-Za-z]:\\\\Users\\\\[^\\\\\\s]+|\\b192\\.168\\.\\d{1,3}\\.\\d{1,3}\\b`
  );

  for (const full of files) {
    const rel = relative(__dirname, full).replace(/\\/g, "/");
    if (rel === "test.mjs") continue;
    const content = readFileSync(full, "utf8");
    assert.equal(secretRe.test(content), false, `Potential leak detected in ${rel}`);
    emailRe.lastIndex = 0;
    let m;
    while ((m = emailRe.exec(content)) !== null) {
      assert.ok(allowedDomains.has(m[1].toLowerCase()), `Unauthorized email domain in ${rel}: ${m[0]}`);
    }
  }
});

if (failed > 0) {
  console.error(`\n❌ Public Goods Test Suite FAILED (${passed} passed, ${failed} failed)`);
  process.exit(1);
}

console.log(`✅ Open Consumer Truth Public Goods PASSED (${passed}/${passed} tests green, 0 leaks)`);
