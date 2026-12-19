export type ConditionTier =
  | "new"
  | "open_box"
  | "certified_refurbished"
  | "seller_refurbished"
  | "used_or_parts";

export type ConditionSubgrade =
  | "factory_sealed"
  | "open_box_excellent"
  | "open_box_good"
  | "open_box_fair"
  | "manufacturer_certified"
  | "marketplace_certified"
  | "seller_renewed"
  | "used_like_new"
  | "used_good"
  | "used_acceptable"
  | "for_parts_or_not_working"
  | null;

export type WarrantyIssuer =
  | "manufacturer"
  | "authorized_retailer"
  | "marketplace_program"
  | "third_party_seller"
  | "none_or_unknown";

export interface ConditionRecord {
  schemaVersion: "1.0.0";
  tier: ConditionTier;
  subgrade: ConditionSubgrade;
  rawConditionLabel: string;
  sourceConditionCode: string | null;
  warranty: {
    issuer: WarrantyIssuer;
    minWarrantyDays: number;
    isManufacturerBacked: boolean;
  };
  isBuyableCompleteUnit: boolean;
  comparableToNewMsrp: boolean;
}

export interface NormalizeConditionInput {
  rawLabel?: string;
  sourceCode?: string | number | null;
  merchantName?: string;
  warrantyDays?: number | null;
}

export interface FakeMsrpInput {
  listingPriceUsd: number;
  claimedListPriceUsd?: number | null;
  conditionTier: ConditionTier;
  claimedListPriceIsNewMsrp?: boolean;
  peerNewMedianUsd?: number | null;
  verifiedHistoryDays?: number;
  median30dUsd?: number | null;
  claimsHistoricalDeal?: boolean;
}

export interface FakeMsrpResult {
  isSuspicious: boolean;
  verdict:
    | "honest_or_unflagged"
    | "fake_discount_confirmed_30d"
    | "misleading_cross_condition_anchor"
    | "inflated_list_price"
    | "unverified_history_claim"
    | "invalid_price";
  flags: string[];
  claimedDiscountPct: number;
  honestDiscountPct: number;
}

export const CONDITION_TIERS: readonly ConditionTier[];
export function normalizeCondition(input?: NormalizeConditionInput): ConditionRecord;
export function validateConditionRecord(record: unknown): { valid: boolean; errors: string[] };
export function detectFakeMsrpDiscount(input: FakeMsrpInput): FakeMsrpResult;
