/**
 * Open Consumer Truth — Transparent TCO & Repair-vs-Replace Formula Library
 *
 * Pure zero-dependency ESM module designed for personal finance apps, calculators,
 * and AI shopping agents. Every formula returns explicit assumptions and guards
 * against NaN, Infinity, division-by-zero, and negative inputs.
 */

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function clampPositive(value, fallback = 0) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return num;
}

/**
 * Calculate transparent Total Cost of Ownership (TCO) over a planned ownership horizon.
 * Covers upfront hardware + mandatory accessories + consumables + energy + maintenance - salvage value.
 */
export function calculateTotalCostOfOwnership(params) {
  const upfrontPriceUsd = clampPositive(params.upfrontPriceUsd);
  const mandatoryAccessoriesUsd = clampPositive(params.mandatoryAccessoriesUsd ?? 0);
  const annualConsumablesUsd = clampPositive(params.annualConsumablesUsd ?? 0);
  const annualEnergyUsd = clampPositive(params.annualEnergyUsd ?? 0);
  const annualMaintenanceUsd = clampPositive(params.annualMaintenanceUsd ?? 0);
  const ownershipYears = Math.max(0.25, clampPositive(params.ownershipYears, 1));
  const usesPerYear = Math.max(0, clampPositive(params.usesPerYear ?? 0));
  const salvageValueUsd = Math.min(
    upfrontPriceUsd + mandatoryAccessoriesUsd,
    clampPositive(params.salvageValueUsd ?? 0)
  );

  const recurringPerYearUsd = annualConsumablesUsd + annualEnergyUsd + annualMaintenanceUsd;
  const totalRecurringUsd = recurringPerYearUsd * ownershipYears;
  const grossCostUsd = upfrontPriceUsd + mandatoryAccessoriesUsd + totalRecurringUsd;
  const totalCostUsd = Math.max(0, grossCostUsd - salvageValueUsd);
  const annualizedCostUsd = totalCostUsd / ownershipYears;
  const totalUses = usesPerYear * ownershipYears;
  const costPerUseUsd = totalUses > 0 ? totalCostUsd / totalUses : null;
  const consumableSharePct =
    grossCostUsd > 0 ? ((annualConsumablesUsd * ownershipYears) / grossCostUsd) * 100 : 0;

  return {
    totalCostUsd: round2(totalCostUsd),
    annualizedCostUsd: round2(annualizedCostUsd),
    costPerUseUsd: costPerUseUsd === null ? null : round2(costPerUseUsd),
    totalRecurringUsd: round2(totalRecurringUsd),
    consumableSharePct: round2(consumableSharePct),
    assumptions: {
      upfrontPriceUsd: round2(upfrontPriceUsd),
      mandatoryAccessoriesUsd: round2(mandatoryAccessoriesUsd),
      annualConsumablesUsd: round2(annualConsumablesUsd),
      annualEnergyUsd: round2(annualEnergyUsd),
      annualMaintenanceUsd: round2(annualMaintenanceUsd),
      ownershipYears: round2(ownershipYears),
      usesPerYear: round2(usesPerYear),
      salvageValueUsd: round2(salvageValueUsd),
    },
  };
}

/**
 * Evaluate Repair vs Certified Refurbished vs Brand-New Replacement using annualized cost
 * and failure-risk adjustment. Maps directly onto the 4-Tier Minimum-Cost Ladder.
 */
export function evaluateRepairVsReplace(params) {
  const repairCostUsd = clampPositive(params.repairCostUsd);
  const repairExtendedYears = Math.max(0.25, clampPositive(params.repairExtendedYears, 1));
  const repairFailureRiskPct = Math.min(95, clampPositive(params.repairFailureRiskPct ?? 10));

  const newPriceUsd = clampPositive(params.newPriceUsd);
  const newExpectedYears = Math.max(0.5, clampPositive(params.newExpectedYears, 5));

  const refurbPriceUsd =
    params.refurbPriceUsd != null && Number.isFinite(Number(params.refurbPriceUsd)) && Number(params.refurbPriceUsd) > 0
      ? Number(params.refurbPriceUsd)
      : null;
  const refurbExpectedYears = Math.max(
    0.5,
    clampPositive(params.refurbExpectedYears ?? newExpectedYears * 0.85, 4)
  );

  // Risk-adjusted effective life of repair: E[life] = extendedYears * (1 - risk * 0.5)
  const riskFactor = 1 - (repairFailureRiskPct / 100) * 0.5;
  const effectiveRepairYears = Math.max(0.25, repairExtendedYears * riskFactor);

  const annualizedRepairUsd = repairCostUsd / effectiveRepairYears;
  const annualizedNewUsd = newPriceUsd / newExpectedYears;
  const annualizedRefurbUsd = refurbPriceUsd !== null ? refurbPriceUsd / refurbExpectedYears : null;

  let recommendedTier;
  let rationale;

  if (repairCostUsd === 0) {
    recommendedTier = "tier_1_keep_or_diy";
    rationale = "A $0 DIY fix or keeping the existing item eliminates 100% of replacement cost.";
  } else if (
    repairCostUsd <= newPriceUsd * 0.5 &&
    annualizedRepairUsd <= annualizedNewUsd &&
    (annualizedRefurbUsd === null || annualizedRepairUsd <= annualizedRefurbUsd)
  ) {
    recommendedTier = "tier_2_repair";
    rationale =
      "Repairing costs under 50% of a new unit and delivers the lowest risk-adjusted annualized cost.";
  } else if (annualizedRefurbUsd !== null && annualizedRefurbUsd < annualizedNewUsd * 0.92) {
    recommendedTier = "tier_3_certified_refurbished";
    rationale =
      "Repair economics are unfavorable; Manufacturer Certified Refurbished beats buying new on annualized cost.";
  } else {
    recommendedTier = "tier_4_buy_new";
    rationale =
      "Repair exceeds the 50% cost rule or yields higher annualized cost than a brand-new replacement.";
  }

  const monthlyNewCost = annualizedNewUsd / 12;
  const breakEvenMonths =
    monthlyNewCost > 0 ? round2(repairCostUsd / monthlyNewCost) : 0;
  const savingsVsNewUsd = round2(Math.max(0, newPriceUsd - repairCostUsd));

  return {
    recommendedTier,
    rationale,
    breakEvenMonths,
    savingsVsNewUsd,
    annualizedComparison: {
      repairUsdPerYear: round2(annualizedRepairUsd),
      refurbUsdPerYear: annualizedRefurbUsd === null ? null : round2(annualizedRefurbUsd),
      newUsdPerYear: round2(annualizedNewUsd),
    },
    assumptions: {
      repairCostUsd: round2(repairCostUsd),
      repairExtendedYears: round2(repairExtendedYears),
      repairFailureRiskPct: round2(repairFailureRiskPct),
      effectiveRepairYears: round2(effectiveRepairYears),
      newPriceUsd: round2(newPriceUsd),
      newExpectedYears: round2(newExpectedYears),
      refurbPriceUsd: refurbPriceUsd === null ? null : round2(refurbPriceUsd),
      refurbExpectedYears: round2(refurbExpectedYears),
    },
  };
}

/**
 * Evaluate Rent/Subscription vs One-Time Buyout (e.g. ISP router rental, tool rental, software buyout).
 */
export function evaluateRentVsBuy(params) {
  const monthlyFeeUsd = clampPositive(params.monthlyFeeUsd);
  const buyoutPriceUsd = clampPositive(params.buyoutPriceUsd);
  const monthlyOwnershipCostUsd = clampPositive(params.monthlyOwnershipCostUsd ?? 0);
  const horizonMonths = Math.max(1, Math.round(clampPositive(params.horizonMonths, 24)));

  const netMonthlySavingsUsd = monthlyFeeUsd - monthlyOwnershipCostUsd;
  const totalRentCostUsd = monthlyFeeUsd * horizonMonths;
  const totalBuyCostUsd = buyoutPriceUsd + monthlyOwnershipCostUsd * horizonMonths;
  const netSavingsOverHorizonUsd = totalRentCostUsd - totalBuyCostUsd;

  const breakEvenMonths =
    netMonthlySavingsUsd > 0 ? round2(buyoutPriceUsd / netMonthlySavingsUsd) : null;

  let recommendation;
  if (breakEvenMonths === null || netSavingsOverHorizonUsd <= 0) {
    recommendation = "keep_renting";
  } else if (breakEvenMonths <= horizonMonths * 0.5) {
    recommendation = "buy_new";
  } else {
    recommendation = "buy_used_or_refurb";
  }

  return {
    recommendation,
    breakEvenMonths,
    totalRentCostUsd: round2(totalRentCostUsd),
    totalBuyCostUsd: round2(totalBuyCostUsd),
    netSavingsOverHorizonUsd: round2(netSavingsOverHorizonUsd),
    assumptions: {
      monthlyFeeUsd: round2(monthlyFeeUsd),
      buyoutPriceUsd: round2(buyoutPriceUsd),
      monthlyOwnershipCostUsd: round2(monthlyOwnershipCostUsd),
      horizonMonths,
    },
  };
}

/**
 * Evaluate whether a Certified Refurbished or Open-Box discount justifies the warranty difference.
 */
export function evaluateRefurbishedValue(params) {
  const newPriceUsd = clampPositive(params.newPriceUsd);
  const refurbPriceUsd = clampPositive(params.refurbPriceUsd);
  const newWarrantyDays = clampPositive(params.newWarrantyDays ?? 365);
  const refurbWarrantyDays = clampPositive(params.refurbWarrantyDays ?? 365);
  const isManufacturerBacked = Boolean(params.isManufacturerBacked);

  if (newPriceUsd <= 0 || refurbPriceUsd <= 0) {
    return {
      effectiveDiscountPct: 0,
      riskAdjustedSavingsUsd: 0,
      verdict: "insufficient_data",
    };
  }

  const rawSavingsUsd = newPriceUsd - refurbPriceUsd;
  const effectiveDiscountPct = (rawSavingsUsd / newPriceUsd) * 100;

  // Transparent risk penalty for shorter warranty or non-manufacturer refurbishing
  const warrantyRatio = newWarrantyDays > 0 ? Math.min(1, refurbWarrantyDays / newWarrantyDays) : 1;
  const warrantyGapPenaltyPct = (1 - warrantyRatio) * 8; // up to 8% value haircut for 0-day warranty
  const issuerPenaltyPct = isManufacturerBacked ? 0 : 7; // 7% haircut for non-OEM seller refurb
  const riskPenaltyUsd = newPriceUsd * ((warrantyGapPenaltyPct + issuerPenaltyPct) / 100);
  const riskAdjustedSavingsUsd = rawSavingsUsd - riskPenaltyUsd;

  let verdict;
  if (riskAdjustedSavingsUsd >= newPriceUsd * 0.15 && effectiveDiscountPct >= 20) {
    verdict = "strong_buy_refurb";
  } else if (riskAdjustedSavingsUsd > 0 && effectiveDiscountPct >= 12) {
    verdict = "reasonable_refurb";
  } else {
    verdict = "buy_new_instead";
  }

  return {
    effectiveDiscountPct: round2(effectiveDiscountPct),
    riskAdjustedSavingsUsd: round2(riskAdjustedSavingsUsd),
    verdict,
    assumptions: {
      newPriceUsd: round2(newPriceUsd),
      refurbPriceUsd: round2(refurbPriceUsd),
      newWarrantyDays: Math.round(newWarrantyDays),
      refurbWarrantyDays: Math.round(refurbWarrantyDays),
      isManufacturerBacked,
      warrantyGapPenaltyPct: round2(warrantyGapPenaltyPct),
      issuerPenaltyPct,
    },
  };
}
