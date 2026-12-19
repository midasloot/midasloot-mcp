export interface TcoParams {
  upfrontPriceUsd: number;
  mandatoryAccessoriesUsd?: number;
  annualConsumablesUsd?: number;
  annualEnergyUsd?: number;
  annualMaintenanceUsd?: number;
  ownershipYears: number;
  usesPerYear?: number;
  salvageValueUsd?: number;
}

export interface TcoResult {
  totalCostUsd: number;
  annualizedCostUsd: number;
  costPerUseUsd: number | null;
  totalRecurringUsd: number;
  consumableSharePct: number;
  assumptions: Required<TcoParams>;
}

export interface RepairVsReplaceParams {
  repairCostUsd: number;
  repairExtendedYears: number;
  repairFailureRiskPct?: number;
  newPriceUsd: number;
  newExpectedYears: number;
  refurbPriceUsd?: number | null;
  refurbExpectedYears?: number;
}

export interface RepairVsReplaceResult {
  recommendedTier:
    | "tier_1_keep_or_diy"
    | "tier_2_repair"
    | "tier_3_certified_refurbished"
    | "tier_4_buy_new";
  rationale: string;
  breakEvenMonths: number;
  savingsVsNewUsd: number;
  annualizedComparison: {
    repairUsdPerYear: number;
    refurbUsdPerYear: number | null;
    newUsdPerYear: number;
  };
  assumptions: Record<string, number | null>;
}

export interface RentVsBuyParams {
  monthlyFeeUsd: number;
  buyoutPriceUsd: number;
  monthlyOwnershipCostUsd?: number;
  horizonMonths: number;
}

export interface RentVsBuyResult {
  recommendation: "keep_renting" | "buy_used_or_refurb" | "buy_new";
  breakEvenMonths: number | null;
  totalRentCostUsd: number;
  totalBuyCostUsd: number;
  netSavingsOverHorizonUsd: number;
  assumptions: Required<RentVsBuyParams>;
}

export interface RefurbishedValueParams {
  newPriceUsd: number;
  refurbPriceUsd: number;
  newWarrantyDays?: number;
  refurbWarrantyDays?: number;
  isManufacturerBacked: boolean;
}

export interface RefurbishedValueResult {
  effectiveDiscountPct: number;
  riskAdjustedSavingsUsd: number;
  verdict: "strong_buy_refurb" | "reasonable_refurb" | "buy_new_instead" | "insufficient_data";
  assumptions?: Record<string, number | boolean>;
}

export function calculateTotalCostOfOwnership(params: TcoParams): TcoResult;
export function evaluateRepairVsReplace(params: RepairVsReplaceParams): RepairVsReplaceResult;
export function evaluateRentVsBuy(params: RentVsBuyParams): RentVsBuyResult;
export function evaluateRefurbishedValue(params: RefurbishedValueParams): RefurbishedValueResult;
