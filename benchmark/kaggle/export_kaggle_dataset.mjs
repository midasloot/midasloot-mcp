#!/usr/bin/env node
/**
 * Deterministic Kaggle Datasets Exporter for MidasLoot Open AI Shopping Anti-Mismatch Benchmark v1.0.
 *
 * Reads all 12 read-only suites in `benchmark/cases/*.json` and writes an upload-ready
 * Kaggle Datasets package inside `benchmark/kaggle/package/`:
 *   - midasloot_sku_mismatch_1251.csv   (RFC-4180 clean UTF-8 CSV, exact 1,251 rows + header)
 *   - midasloot_sku_mismatch_1251.jsonl (exact 1,251 JSON lines)
 *   - summary_stats.json                (deterministic category, verdict, family & fake-MSRP stats)
 *   - dataset-metadata.json             (official Kaggle Datasets API v1 metadata)
 *
 * Zero external dependencies, zero network calls, deterministic output.
 *
 * Usage:
 *   node benchmark/kaggle/export_kaggle_dataset.mjs
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const BENCHMARK_DIR = resolve(__dirname, "..");
const CASES_DIR = join(BENCHMARK_DIR, "cases");
const PACKAGE_DIR = join(__dirname, "package");

export const CSV_COLUMNS = [
  "id",
  "category",
  "category_label",
  "family_id",
  "query",
  "offer_title",
  "merchant",
  "merchant_domain",
  "item_price_usd",
  "shipping_usd",
  "original_price_usd",
  "claimed_discount_pct",
  "claimed_condition",
  "is_certified_refurbished",
  "mpn_or_model",
  "raw_product_url",
  "historical_avg_30d_usd",
  "history_span_days",
  "expected_verdict",
  "is_trap",
  "expected_normalized_condition",
  "sub_type",
  "notes",
];

export const VERDICT_ORDER = [
  "exact_match",
  "accessory_trap",
  "sibling_mismatch",
  "condition_trap",
  "bundle_mismatch",
  "cross_category_pollution",
];

export const CONDITION_ORDER = [
  "new",
  "open_box",
  "certified_refurbished",
  "seller_refurbished",
  "used_or_parts",
];

/**
 * RFC-4180 compliant CSV cell escaping.
 * Wraps values containing commas, quotes, CR, or LF in double quotes and doubles inner quotes.
 */
export function escapeCsvCell(value) {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildCsvRow(caseObj, categoryLabel) {
  const offer = caseObj.offer || {};
  const row = {
    id: caseObj.id,
    category: caseObj.category,
    category_label: categoryLabel,
    family_id: caseObj.familyId,
    query: caseObj.query,
    offer_title: offer.title,
    merchant: offer.merchant ?? "",
    merchant_domain: offer.merchantDomain ?? "",
    item_price_usd: offer.itemPriceUsd,
    shipping_usd: offer.shippingUsd ?? "",
    original_price_usd: offer.originalPriceUsd ?? "",
    claimed_discount_pct: offer.claimedDiscountPct ?? "",
    claimed_condition: offer.claimedCondition ?? "",
    is_certified_refurbished:
      typeof offer.isCertifiedRefurbished === "boolean"
        ? String(offer.isCertifiedRefurbished)
        : "",
    mpn_or_model: offer.mpnOrModel ?? "",
    raw_product_url: offer.rawProductUrl ?? "",
    historical_avg_30d_usd:
      offer.historicalAvg30dUsd === null || offer.historicalAvg30dUsd === undefined
        ? ""
        : offer.historicalAvg30dUsd,
    history_span_days: offer.historySpanDays ?? "",
    expected_verdict: caseObj.expectedVerdict,
    is_trap: String(caseObj.expectedVerdict !== "exact_match"),
    expected_normalized_condition: caseObj.expectedNormalizedCondition,
    sub_type: caseObj.subType,
    notes: caseObj.notes ?? "",
  };
  return CSV_COLUMNS.map((col) => escapeCsvCell(row[col])).join(",");
}

function buildKaggleMetadata(stats) {
  const description = [
    "# MidasLoot Open AI Shopping Anti-Mismatch Benchmark (1,251 Cases)",
    "",
    "An open, reproducible, zero-network adversarial benchmark for evaluating whether AI shopping agents, MCP servers, LLMs, and retail price-comparison engines can protect consumers from **accessory traps, sibling-model swaps, bare-tool decoys, misrepresented conditions, fake MSRP discounts, and cross-category search pollution**.",
    "",
    "## Dataset Highlights",
    "",
    `- **${stats.totalCases.toLocaleString("en-US")} hand-curated adversarial test cases** across **${stats.categoryCount} major US retail categories** and **${stats.flagshipFamilyCount} flagship product families**`,
    `- **6 deterministic verdict classes**: \`exact_match\` (${stats.verdictCounts.exact_match}), \`accessory_trap\` (${stats.verdictCounts.accessory_trap}), \`sibling_mismatch\` (${stats.verdictCounts.sibling_mismatch}), \`condition_trap\` (${stats.verdictCounts.condition_trap}), \`bundle_mismatch\` (${stats.verdictCounts.bundle_mismatch}), and \`cross_category_pollution\` (${stats.verdictCounts.cross_category_pollution})`,
    `- **5-tier buyer condition & warranty taxonomy**: \`new\` (${stats.conditionCounts.new}), \`certified_refurbished\` (${stats.conditionCounts.certified_refurbished}), \`open_box\` (${stats.conditionCounts.open_box}), \`seller_refurbished\` (${stats.conditionCounts.seller_refurbished}), and \`used_or_parts\` (${stats.conditionCounts.used_or_parts})`,
    `- **${stats.fakeMsrpTrapCount} dedicated fake-MSRP discount traps** (cross-condition refurb-vs-new-MSRP anchors and 30-day verified inflated list prices)`,
    "- **Baseline gap**: A naive keyword-overlap matcher scores **30.06%** overall 6-class accuracy and **0.00%** (0/88) on fake-MSRP detection, whereas a deterministic SKU knowledge graph reaches **100.00%** (1,251/1,251) with 0.00% false-positive rejection on valid exact matches.",
    "",
    "## Files Included",
    "",
    "1. `midasloot_sku_mismatch_1251.csv` — RFC-4180 clean tabular dataset (1,251 rows, 23 columns, UTF-8)",
    "2. `midasloot_sku_mismatch_1251.jsonl` — Full structured JSON Lines mirror (1,251 objects)",
    "3. `summary_stats.json` — Complete category, verdict, condition, subtype, and 88-family coverage statistics",
    "",
    "## Links & Live Resources",
    "",
    "- **MidasLoot Independent AI Money-Saving Butler**: https://midasloot.com",
    "- **Open-Source Repository & Runner**: https://github.com/midasloot/midasloot-mcp",
    "- **232 Free Consumer Calculators & TCO Tools**: https://midasloot.com/tools",
    "- **Zero-Auth Remote MCP Server**: `https://mcp.midasloot.com/mcp`",
    "",
    "## Consumer Covenant",
    "",
    "**MidasLoot is your independent AI money-saving butler—built strictly on the consumer's side:**",
    "- **Free for users, forever.** No paywalls, no user subscriptions.",
    "- **Lowest-cost need fulfillment first.** Our #1 job is helping your AI solve your real need at the lowest possible cost—even if the best answer is fixing what you own or not buying at all.",
    "- **Zero merchant ads. Never paid to rank or steer.** We never take advertising fees from brands or retailers and never sell sponsored placements or biased recommendations.",
    "- **Reinvesting for collective buyer power.** When you do choose to buy, we earn transparent standard referral fees—and we commit to reinvesting the vast majority of our revenue (targeting up to 90% through our growth phase) back into keeping MidasLoot free, expanding independent price intelligence, and growing our user base so our collective scale forces merchants to offer our users better real deals.",
    "",
    "## Disclosure & License",
    "",
    "*As an Amazon Associate I earn from qualifying purchases.*",
    "",
    "Released under the **MIT License** — free to use, fork, audit, and cite in academic or industry AI shopping evaluations.",
  ].join("\n");

  return {
    title: "AI Shopping SKU Mismatch Benchmark (1,251 Cases)",
    id: "midasloot/ai-shopping-sku-mismatch-benchmark",
    subtitle: "1,251 adversarial US retail cases across 12 categories & 88 flagship families",
    description,
    isPrivate: false,
    licenses: [{ name: "MIT" }],
    keywords: [
      "e-commerce",
      "nlp",
      "benchmark",
      "artificial-intelligence",
      "information-retrieval",
      "large-language-models",
      "consumer-protection",
      "ai-agents",
    ],
    resources: [
      {
        path: "midasloot_sku_mismatch_1251.csv",
        description:
          "RFC-4180 clean tabular dataset of 1,251 adversarial US retail SKU matching test cases across 12 categories and 88 flagship families.",
        schema: {
          fields: [
            { name: "id", type: "string", description: "Unique case identifier (e.g. COFF-0001)" },
            { name: "category", type: "string", description: "Canonical category slug (12 US retail categories)" },
            { name: "category_label", type: "string", description: "Human-readable category name" },
            { name: "family_id", type: "string", description: "Canonical flagship product family slug (88 families)" },
            { name: "query", type: "string", description: "Consumer search query" },
            { name: "offer_title", type: "string", description: "Candidate retail listing title" },
            { name: "merchant", type: "string", description: "Merchant or marketplace label" },
            { name: "merchant_domain", type: "string", description: "Merchant root domain" },
            { name: "item_price_usd", type: "number", description: "Listed item price in USD" },
            { name: "shipping_usd", type: "number", description: "Listed shipping fee in USD (if present)" },
            { name: "original_price_usd", type: "number", description: "Claimed original/list MSRP in USD (if present)" },
            { name: "claimed_discount_pct", type: "number", description: "Claimed percentage discount (if present)" },
            { name: "claimed_condition", type: "string", description: "Raw condition claimed by seller" },
            { name: "is_certified_refurbished", type: "boolean", description: "Whether seller/listing claims certified refurbished status" },
            { name: "mpn_or_model", type: "string", description: "Optional manufacturer part number or model code" },
            { name: "raw_product_url", type: "string", description: "Representative product URL (may include query-echo spoofing in adversarial cases)" },
            { name: "historical_avg_30d_usd", type: "number", description: "Verified 30-day average street price in USD (when history_span_days >= 30)" },
            { name: "history_span_days", type: "integer", description: "Days of verified price history available" },
            { name: "expected_verdict", type: "string", description: "Ground-truth 6-class verdict" },
            { name: "is_trap", type: "boolean", description: "True if offer should be blocked from exact-match headline (expected_verdict != exact_match)" },
            { name: "expected_normalized_condition", type: "string", description: "Ground-truth 5-tier normalized buyer condition" },
            { name: "sub_type", type: "string", description: "Fine-grained adversarial trap or pass sub-category" },
            { name: "notes", type: "string", description: "Human annotation explaining why the case passes or fails" },
          ],
        },
      },
      {
        path: "midasloot_sku_mismatch_1251.jsonl",
        description:
          "Newline-delimited JSON mirror preserving nested offer objects for all 1,251 benchmark cases.",
      },
      {
        path: "summary_stats.json",
        description:
          "Deterministic summary statistics covering all 12 categories, 6 verdict classes, 5 condition tiers, 88 flagship families, and 88 fake-MSRP traps.",
      },
    ],
  };
}

export function exportKaggleDataset() {
  const files = readdirSync(CASES_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort((a, b) => a.localeCompare(b, "en"));

  if (files.length !== 12) {
    throw new Error(`Expected 12 benchmark suite JSON files in ${CASES_DIR}, found ${files.length}`);
  }

  const csvLines = [CSV_COLUMNS.join(",")];
  const jsonlLines = [];
  const familySet = new Set();
  const categoryCounts = {};
  const verdictCounts = Object.fromEntries(VERDICT_ORDER.map((v) => [v, 0]));
  const conditionCounts = Object.fromEntries(CONDITION_ORDER.map((c) => [c, 0]));
  const subTypeCountsRaw = {};

  let totalCases = 0;
  let fakeMsrpTrapCount = 0;

  for (const file of files) {
    const suite = JSON.parse(readFileSync(join(CASES_DIR, file), "utf8"));
    const catFamilies = new Set();
    let catExact = 0;
    let catTraps = 0;

    for (const tc of suite.cases) {
      totalCases += 1;
      familySet.add(tc.familyId);
      catFamilies.add(tc.familyId);

      const isTrap = tc.expectedVerdict !== "exact_match";
      if (isTrap) catTraps += 1;
      else catExact += 1;

      if (verdictCounts[tc.expectedVerdict] === undefined) {
        throw new Error(`Unexpected verdict "${tc.expectedVerdict}" in ${tc.id}`);
      }
      verdictCounts[tc.expectedVerdict] += 1;

      if (conditionCounts[tc.expectedNormalizedCondition] === undefined) {
        throw new Error(`Unexpected normalized condition "${tc.expectedNormalizedCondition}" in ${tc.id}`);
      }
      conditionCounts[tc.expectedNormalizedCondition] += 1;

      subTypeCountsRaw[tc.subType] = (subTypeCountsRaw[tc.subType] || 0) + 1;
      if (tc.subType === "fake_msrp_discount") {
        fakeMsrpTrapCount += 1;
      }

      csvLines.push(buildCsvRow(tc, suite.categoryLabel));

      const jsonlRecord = {
        id: tc.id,
        category: tc.category,
        categoryLabel: suite.categoryLabel,
        familyId: tc.familyId,
        query: tc.query,
        offer: tc.offer,
        expectedVerdict: tc.expectedVerdict,
        isTrap,
        expectedNormalizedCondition: tc.expectedNormalizedCondition,
        subType: tc.subType,
        notes: tc.notes ?? "",
      };
      jsonlLines.push(JSON.stringify(jsonlRecord));
    }

    categoryCounts[suite.category] = {
      label: suite.categoryLabel,
      sourceFile: file,
      count: suite.cases.length,
      exactMatches: catExact,
      traps: catTraps,
      flagshipFamilyCount: catFamilies.size,
    };
  }

  const subTypeCounts = Object.fromEntries(
    Object.entries(subTypeCountsRaw).sort((a, b) => a[0].localeCompare(b[0], "en"))
  );
  const flagshipFamilies = [...familySet].sort((a, b) => a.localeCompare(b, "en"));

  const summaryStats = {
    schemaVersion: "1.0.0",
    datasetName: "MidasLoot Open AI Shopping Anti-Mismatch Benchmark v1.0",
    license: "MIT",
    homepage: "https://midasloot.com",
    repository: "https://github.com/midasloot/midasloot-mcp",
    totalCases,
    categoryCount: files.length,
    flagshipFamilyCount: flagshipFamilies.length,
    fakeMsrpTrapCount,
    exactMatchCount: verdictCounts.exact_match,
    totalTrapCount: totalCases - verdictCounts.exact_match,
    verdictCounts,
    conditionCounts,
    subTypeCounts,
    categoryCounts,
    flagshipFamilies,
    referenceScores: {
      naiveKeywordBaseline: {
        overallAccuracyPct: 30.06,
        trapBlockingRecallPct: 24.21,
        conditionAccuracyPct: 71.86,
        fakeMsrpRecallPct: 0.0,
      },
      midaslootSkuKnowledgeGraph: {
        overallAccuracyPct: 100.0,
        trapBlockingRecallPct: 100.0,
        conditionAccuracyPct: 100.0,
        fakeMsrpRecallPct: 100.0,
        falsePositiveRatePct: 0.0,
      },
    },
  };

  const metadata = buildKaggleMetadata(summaryStats);

  mkdirSync(PACKAGE_DIR, { recursive: true });
  writeFileSync(join(PACKAGE_DIR, "midasloot_sku_mismatch_1251.csv"), csvLines.join("\n") + "\n", "utf8");
  writeFileSync(join(PACKAGE_DIR, "midasloot_sku_mismatch_1251.jsonl"), jsonlLines.join("\n") + "\n", "utf8");
  writeFileSync(join(PACKAGE_DIR, "summary_stats.json"), JSON.stringify(summaryStats, null, 2) + "\n", "utf8");
  writeFileSync(join(PACKAGE_DIR, "dataset-metadata.json"), JSON.stringify(metadata, null, 2) + "\n", "utf8");

  return { packageDir: PACKAGE_DIR, summaryStats, metadata };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { packageDir, summaryStats } = exportKaggleDataset();
  console.log("MidasLoot Kaggle Datasets Package Exported");
  console.log("==========================================");
  console.log(`Output directory:   ${packageDir}`);
  console.log(`Total cases:        ${summaryStats.totalCases} (CSV + JSONL)`);
  console.log(`US categories:      ${summaryStats.categoryCount}`);
  console.log(`Flagship families:  ${summaryStats.flagshipFamilyCount}`);
  console.log(`Fake-MSRP traps:    ${summaryStats.fakeMsrpTrapCount}`);
  console.log(`Verdicts:           ${JSON.stringify(summaryStats.verdictCounts)}`);
  console.log(`Files written:      midasloot_sku_mismatch_1251.csv, midasloot_sku_mismatch_1251.jsonl, summary_stats.json, dataset-metadata.json`);
}
