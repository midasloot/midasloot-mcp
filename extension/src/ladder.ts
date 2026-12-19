/**
 * 4-Tier Minimum-Cost Savings Butler Ladder Engine.
 *
 * Implements MidasLoot's "Do You Really Need It?" consumer-first philosophy:
 *   Tier 1: Zero-Cost Walk Away / Fix-First quick check
 *   Tier 2: Minimal-Cost Basic / Open-Box / Certified Refurb 30%–45% savings estimator + warranty checklist
 *   Tier 3: One-click live MidasLoot non-Google First-Hand Superset check (https://midasloot.com/?q=...)
 *   Tier 4: One-click Personal Agent (Claude / ChatGPT / Codex / Cursor / MCP) bridge (https://midasloot.com/install)
 */

import {
  buildMidasLootInstallUrl,
  buildMidasLootSearchUrl,
  buildMidasLootToolsUrl,
} from "./compliance.js";
import type { ConditionHint, DetectedProduct, ProductCategory } from "./detector.js";

export interface Tier1FixFirst {
  readonly promptQuestion: string;
  readonly coolingOffNote: string;
  readonly checklist: readonly string[];
}

export interface Tier2RefurbEstimate {
  readonly alreadyDiscountedCondition: boolean;
  readonly baselinePriceUsd: number | null;
  readonly targetPriceLowUsd: number | null;
  readonly targetPriceHighUsd: number | null;
  readonly savingsLowUsd: number | null;
  readonly savingsHighUsd: number | null;
  readonly savingsRangeLabel: string;
  readonly recommendedChannels: readonly string[];
  readonly warrantyChecklist: readonly string[];
}

export interface Tier3LiveSuperset {
  readonly query: string;
  readonly maxPriceUsd: number | null;
  readonly searchUrl: string;
  readonly toolsUrl: string;
  readonly headline: string;
}

export interface Tier4AgentBridge {
  readonly installUrl: string;
  readonly cliCommand: string;
  readonly headline: string;
  readonly supportedAgents: readonly string[];
}

export interface SavingsButlerLadder {
  readonly tier1: Tier1FixFirst;
  readonly tier2: Tier2RefurbEstimate;
  readonly tier3: Tier3LiveSuperset;
  readonly tier4: Tier4AgentBridge;
}

const CATEGORY_FIX_TIPS: Record<ProductCategory, readonly string[]> = {
  appliances: [
    "Check if a $20–$45 replacement battery, HEPA filter, or belt fixes your current unit.",
    "Verify whether your existing appliance is still inside a 1–2 year manufacturer or credit-card extended warranty.",
    "Pause 72 hours: most impulse appliance upgrades fade once the current unit is cleaned/descaled.",
  ],
  kitchen: [
    "Descale, swap a $10 silicone gasket, or sharpen existing blades before replacing the whole machine.",
    "Check total ownership cost (filters, pods, grinders, descaler) — consumables often exceed the unit price.",
    "Ask whether a $35 manual/basic alternative covers 95% of your weekly routine.",
  ],
  computing: [
    "Check if a $40–$80 SSD, RAM, or replacement battery extends your current machine by 2+ years.",
    "Compare actual workload specs — previous-gen M-series/Ryzen models deliver ~90% of performance at 35% less.",
    "Audit recurring software/cloud subscriptions tied to this hardware before buying.",
  ],
  audio: [
    "Replacing worn earpads ($15–$25) restores seal and noise cancellation on most flagship headphones.",
    "Previous-generation flagship headphones often cost 35%–45% less with near-identical sound quality.",
    "Wait 72 hours to verify whether you need active ANC or a durable wired/basic pair.",
  ],
  home_tools: [
    "For one-off home projects, tool libraries or $20/day rentals beat owning a $250+ tool.",
    "Check bare-tool pricing if you already own compatible batteries and chargers.",
    "Factory reconditioned tools from the manufacturer carry official warranties at 30%–45% off.",
  ],
  outdoor: [
    "Re-waterproofing (DWR wash), patch tape, or a $15 zipper repair often revives technical gear.",
    "Check REI Re/Supply, Patagonia Worn Wear, or local gear swaps before paying full retail.",
    "Borrow or rent for a single trip before committing to high-ticket gear.",
  ],
  photography: [
    "Lighting and a clean sensor upgrade image quality far more than a new camera body.",
    "Used/open-box lenses from MPB, KEH, or B&H Used retain value and save 30%–45%.",
    "Rent the lens for one weekend before buying to confirm it earns space in your bag.",
  ],
  electronics: [
    "Check if a software reset, cable swap, or battery service solves the annoyance for under $50.",
    "Skip launch-year markups — last year's model or certified refurb delivers the same core experience.",
    "Apply the 72-hour rule before checking out on any item over $150.",
  ],
  general: [
    "Can you repair, borrow, or repurpose something you already own for $0–$30?",
    "Check whether a simpler, no-frills basic model solves the exact job without paying for brand tax.",
    "Wait 72 hours — if you still genuinely need it, proceed to Certified Refurb or Live Superset check.",
  ],
};

const CATEGORY_REFURB_CHANNELS: Record<ProductCategory, readonly string[]> = {
  computing: ["Manufacturer Certified Refurbished", "Best Buy Open-Box Excellent", "eBay Refurbished (1–2 yr Allstate)"],
  electronics: ["Manufacturer Certified Refurbished", "Best Buy Open-Box", "eBay Certified Refurbished"],
  audio: ["Manufacturer Refurbished (Sony/Bose/Apple)", "Best Buy Open-Box Excellent", "eBay Certified Refurbished"],
  appliances: ["Manufacturer Factory Refurbished (Dyson/Shark)", "Best Buy Open-Box", "Costco Member Return-Protected"],
  kitchen: ["Manufacturer Remanufactured (Breville/Vitamix)", "Open-Box Excellent", "Previous-Gen Basic Model"],
  home_tools: ["Direct Factory Reconditioned (CPO/Manufacturer)", "Bare-Tool Only SKU", "Open-Box"],
  outdoor: ["REI Re/Supply", "Brand Worn-Wear / Used Programs", "Last-Season Colorway Clearance"],
  photography: ["B&H Used Department", "KEH / MPB Graded Used", "Manufacturer Refurbished"],
  general: ["Manufacturer Certified Refurbished", "Best Buy / Retailer Open-Box", "eBay Certified Refurbished"],
};

const CATEGORY_WARRANTY_CHECKS: Record<ProductCategory, readonly string[]> = {
  computing: [
    "Verify >= 90-day (ideally 1-year) manufacturer or Allstate warranty",
    "Confirm battery health >= 85% and zero activation/MDM lock",
    "Verify original-spec charger & minimum 30-day free return window",
  ],
  photography: [
    "Check shutter count & clean glass (no fungus/haze) grading",
    "Confirm >= 90-day / 180-day dealer warranty (B&H Used / KEH / MPB)",
    "Verify US warranty eligibility (avoid surprise gray-market exclusions)",
  ],
  appliances: [
    "Confirm factory-replaced filters, battery, and seals",
    "Verify >= 6-month to 1-year warranty and full attachment list",
    "Check replacement consumable cost before locking in",
  ],
  electronics: [
    "Confirm >= 90-day to 1-year Certified Refurbished warranty",
    "Check return window (>= 30 days) and restocking fee = $0",
    "Verify model number matches full specs (not a stripped-down variant)",
  ],
  audio: [
    "Verify fresh ear tips / sanitized earpads & full charging case included",
    "Confirm >= 90-day warranty and genuine serial number verification",
    "Verify minimum 30-day return window",
  ],
  kitchen: [
    "Verify factory-sanitized parts and included carafe/attachments",
    "Confirm >= 6-month to 1-year manufacturer warranty",
    "Check 30-day return policy with no restocking fee",
  ],
  home_tools: [
    "Verify whether battery + charger are included or bare-tool only",
    "Confirm factory reconditioned 1-year warranty",
    "Inspect free return window in case of chuck/motor play",
  ],
  outdoor: [
    "Inspect waterproof seam tape, zippers, and structural poles",
    "Confirm return eligibility (note: some Re/Supply final-sale items differ)",
    "Verify manufacturer lifetime repair coverage on second-hand gear",
  ],
  general: [
    "Confirm >= 90-day warranty (1-year on Certified Refurbished)",
    "Verify 30-day return window with $0 restocking fee",
    "Check that essential cables, manuals, and accessories are included",
  ],
};

export function isAlreadyDiscountedCondition(condition: ConditionHint): boolean {
  return condition === "refurbished" || condition === "open_box" || condition === "used";
}

export function buildSavingsButlerLadder(
  product: Pick<DetectedProduct, "cleanQuery" | "priceUsd" | "condition" | "category">,
  coolingOffHours = 72,
): SavingsButlerLadder {
  const category = product.category;
  const price = product.priceUsd;
  const alreadyDiscounted = isAlreadyDiscountedCondition(product.condition);

  // Tier 1: Zero-Cost Walk Away / Fix-First
  const tier1: Tier1FixFirst = {
    promptQuestion: "Do you really need to buy new today?",
    coolingOffNote: `Rule of thumb: wait ${coolingOffHours} hours before buying non-essential items over $100.`,
    checklist: CATEGORY_FIX_TIPS[category],
  };

  // Tier 2: Minimal-Cost Basic / Open-Box / Certified Refurb Estimator (30%–45% savings range)
  let targetPriceLowUsd: number | null = null;
  let targetPriceHighUsd: number | null = null;
  let savingsLowUsd: number | null = null;
  let savingsHighUsd: number | null = null;
  let savingsRangeLabel = "Typically 30%–45% less than retail new";

  if (typeof price === "number" && Number.isFinite(price) && price > 0) {
    if (alreadyDiscounted) {
      savingsRangeLabel =
        "Already listed as Open-Box / Refurb / Used — verify warranty & compare total delivered price below";
    } else {
      targetPriceLowUsd = Math.round(price * 0.55);
      targetPriceHighUsd = Math.round(price * 0.70);
      savingsLowUsd = Math.round(price * 0.30);
      savingsHighUsd = Math.round(price * 0.45);
      savingsRangeLabel = `Est. $${targetPriceLowUsd.toLocaleString("en-US")}–$${targetPriceHighUsd.toLocaleString("en-US")} (save $${savingsLowUsd.toLocaleString("en-US")}–$${savingsHighUsd.toLocaleString("en-US")} · 30%–45% off)`;
    }
  }

  const tier2: Tier2RefurbEstimate = {
    alreadyDiscountedCondition: alreadyDiscounted,
    baselinePriceUsd: price,
    targetPriceLowUsd,
    targetPriceHighUsd,
    savingsLowUsd,
    savingsHighUsd,
    savingsRangeLabel,
    recommendedChannels: CATEGORY_REFURB_CHANNELS[category],
    warrantyChecklist: CATEGORY_WARRANTY_CHECKS[category],
  };

  // Tier 3: Live Non-Google First-Hand Superset Check
  const searchUrl = buildMidasLootSearchUrl(product.cleanQuery, price);
  const toolsUrl = buildMidasLootToolsUrl();
  const tier3: Tier3LiveSuperset = {
    query: product.cleanQuery,
    maxPriceUsd: price,
    searchUrl,
    toolsUrl,
    headline: "Verify real delivered prices across independent non-Google sources",
  };

  // Tier 4: Personal Agent (MCP) Bridge
  const tier4: Tier4AgentBridge = {
    installUrl: buildMidasLootInstallUrl(),
    cliCommand: "npx -y midasloot-mcp",
    headline: "Install MidasLoot in your Personal Agent (Claude / ChatGPT / Codex / Cursor / MCP)",
    supportedAgents: ["Claude", "ChatGPT", "Codex", "Cursor", "MCP"],
  };

  return { tier1, tier2, tier3, tier4 };
}
