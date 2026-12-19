import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  CANONICAL_COVENANT_COMMITMENTS,
  CANONICAL_COVENANT_HEADLINE,
  CANONICAL_COVENANT_PLAIN,
} from "../src/covenant.js";
import { buildSavingsButlerLadder } from "../src/ladder.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const EXT_ROOT = join(__dirname, "..");

describe("4-Tier Minimum-Cost Savings Butler Ladder", () => {
  it("computes accurate 30%–45% refurb/open-box savings and compliant Tier 3/4 links", () => {
    const ladder = buildSavingsButlerLadder(
      {
        cleanQuery: "Dyson V15 Detect Cordless Vacuum",
        priceUsd: 749,
        condition: "new",
        category: "appliances",
      },
      72,
    );

    // Tier 1
    expect(ladder.tier1.promptQuestion).toBe("Do you really need to buy new today?");
    expect(ladder.tier1.coolingOffNote).toContain("72 hours");
    expect(ladder.tier1.checklist.length).toBeGreaterThanOrEqual(3);

    // Tier 2: 30%-45% savings on $749 -> target $412-$524, save $225-$337
    expect(ladder.tier2.alreadyDiscountedCondition).toBe(false);
    expect(ladder.tier2.targetPriceLowUsd).toBe(Math.round(749 * 0.55));
    expect(ladder.tier2.targetPriceHighUsd).toBe(Math.round(749 * 0.70));
    expect(ladder.tier2.savingsLowUsd).toBe(Math.round(749 * 0.30));
    expect(ladder.tier2.savingsHighUsd).toBe(Math.round(749 * 0.45));
    expect(ladder.tier2.savingsRangeLabel).toContain("30%–45%");
    expect(ladder.tier2.warrantyChecklist.length).toBeGreaterThanOrEqual(3);

    // Tier 3
    expect(ladder.tier3.searchUrl).toBe(
      "https://midasloot.com/?q=Dyson+V15+Detect+Cordless+Vacuum&max_price=749",
    );
    expect(ladder.tier3.toolsUrl).toBe("https://midasloot.com/tools");

    // Tier 4
    expect(ladder.tier4.installUrl).toBe("https://midasloot.com/install");
    expect(ladder.tier4.supportedAgents).toEqual(["Claude", "ChatGPT", "Codex", "Cursor", "MCP"]);
  });

  it("handles already-refurbished or open-box items without double-discounting", () => {
    const ladder = buildSavingsButlerLadder({
      cleanQuery: "Sony WH-1000XM5",
      priceUsd: 219,
      condition: "refurbished",
      category: "audio",
    });

    expect(ladder.tier2.alreadyDiscountedCondition).toBe(true);
    expect(ladder.tier2.targetPriceLowUsd).toBeNull();
    expect(ladder.tier2.savingsRangeLabel).toContain("Already listed as Open-Box / Refurb / Used");
  });
});

describe("Canonical Consumer Covenant & FTC Legal Wording Audit", () => {
  it("preserves all 4 canonical commitments verbatim including exact FTC growth-phase phrasing", () => {
    expect(CANONICAL_COVENANT_HEADLINE).toBe(
      "MidasLoot is your independent AI money-saving butler—built strictly on the consumer's side:",
    );
    expect(CANONICAL_COVENANT_COMMITMENTS).toHaveLength(4);
    expect(CANONICAL_COVENANT_COMMITMENTS.map((c) => c.id)).toEqual([
      "free_forever",
      "lowest_cost_first",
      "zero_merchant_ads",
      "collective_buyer_power",
    ]);

    // Mandatory FTC growth-phase target phrasing
    expect(CANONICAL_COVENANT_PLAIN).toContain("targeting up to 90% through our growth phase");
    expect(CANONICAL_COVENANT_PLAIN).toContain("Zero merchant ads. Never paid to rank or steer.");
    expect(CANONICAL_COVENANT_PLAIN).toContain("Free for users, forever.");
  });

  it("contains ZERO [Sponsored] tags or merchant ad slots in extension UI or copy", () => {
    for (const rel of ["src/popup.html", "src/card.html", "src/covenant.ts", "src/ladder.ts", "src/popup.ts"]) {
      const content = readFileSync(join(EXT_ROOT, rel), "utf8");
      expect(content).not.toContain("[Sponsored]");
    }
  });
});
