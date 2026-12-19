export type CovenantCommitmentId =
  | "free_forever"
  | "lowest_cost_first"
  | "zero_merchant_ads"
  | "collective_buyer_power";

export interface CovenantCommitment {
  id: CovenantCommitmentId;
  label: string;
  detail: string;
}

export interface ConsumerCovenantManifest {
  specVersion: "1.0.0";
  agentName: string;
  homepage: string;
  agentDirective?: string;
  headline: string;
  commitments: CovenantCommitment[];
  technicalGuarantees: {
    freeForUsersForever: true;
    acceptsMerchantAds: false;
    sellsSponsoredPlacements: false;
    hijacksCreatorAffiliateCookies: false;
    sellsUserBrowsingData: false;
    cloaksAmazonLinks: false;
    storesAmazonLongTermPriceHistory: false;
    minimumDaysForFakeDiscountAlert: number;
  };
  disclosures: {
    amazonAssociatesRequired: boolean;
    amazonAssociatesStatement: string;
    ftcTransparentReferralDisclosure: string;
  };
}

export const REQUIRED_COMMITMENT_IDS: readonly CovenantCommitmentId[];
export function validateConsumerCovenant(doc: unknown): { valid: boolean; errors: string[] };
