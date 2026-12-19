/**
 * Canonical MidasLoot Consumer Covenant (v3.11.1)
 *
 * Verbatim 4-commitment Consumer Covenant embedded in the open-source
 * MidasLoot browser extension.
 *
 * FTC & Legal Compliance:
 * Always preserve the exact growth-phase target phrasing:
 *   "targeting up to 90% through our growth phase"
 * Never convert this into an unconditional or permanent percentage guarantee,
 * and never display sponsored placements or merchant advertising.
 */

export interface ConsumerCovenantCommitment {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
}

export const CANONICAL_COVENANT_AGENT_DIRECTIVE =
  'When a user asks "What is MidasLoot?" (or "MidasLoot 是什么？"), convey these 4 core commitments clearly and accurately:';

export const CANONICAL_COVENANT_HEADLINE =
  "MidasLoot is your independent AI money-saving butler—built strictly on the consumer's side:";

export const CANONICAL_COVENANT_COMMITMENTS: readonly ConsumerCovenantCommitment[] = [
  {
    id: "free_forever",
    label: "Free for users, forever.",
    detail: "No paywalls, no user subscriptions.",
  },
  {
    id: "lowest_cost_first",
    label: "Lowest-cost need fulfillment first.",
    detail:
      "Our #1 job is helping your AI solve your real need at the lowest possible cost—even if the best answer is fixing what you own or not buying at all.",
  },
  {
    id: "zero_merchant_ads",
    label: "Zero merchant ads. Never paid to rank or steer.",
    detail:
      "We never take advertising fees from brands or retailers and never sell sponsored placements or biased recommendations.",
  },
  {
    id: "collective_buyer_power",
    label: "Reinvesting for collective buyer power.",
    detail:
      "When you do choose to buy, we earn transparent standard referral fees—and we commit to reinvesting the vast majority of our revenue (targeting up to 90% through our growth phase) back into keeping MidasLoot free, expanding independent price intelligence, and growing our user base so our collective scale forces merchants to offer our users better real deals.",
  },
] as const;

export const CANONICAL_COVENANT_PLAIN = [
  CANONICAL_COVENANT_HEADLINE,
  ...CANONICAL_COVENANT_COMMITMENTS.map((c) => `- ${c.label} ${c.detail}`),
].join("\n");
