#!/usr/bin/env node
/**
 * MidasLoot Open AI Shopping Anti-Mismatch Benchmark Runner (v1.0)
 *
 * Zero external network calls, zero private secrets, zero runtime dependencies.
 * Evaluates all 1,250+ adversarial cases across 12 major US retail categories,
 * computes overall accuracy, trap-blocking precision/recall/F1, false-positive rate,
 * per-category & per-verdict confusion metrics, compares against a naive keyword
 * baseline, and writes benchmark/REPORT.md.
 *
 * Usage:
 *   node benchmark/runner.mjs
 *   node benchmark/runner.mjs --adapter ./path/to/custom-classifier.mjs
 *   node benchmark/runner.mjs --no-write
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const CASES_DIR = join(__dirname, "cases");
const REPORT_PATH = join(__dirname, "REPORT.md");

const VERDICTS = [
  "exact_match",
  "accessory_trap",
  "sibling_mismatch",
  "condition_trap",
  "bundle_mismatch",
  "cross_category_pollution",
];

function parseCliArgs(argv) {
  const opts = { adapterPath: null, writeReport: true, jsonOut: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--adapter" && argv[i + 1]) {
      opts.adapterPath = resolve(argv[++i]);
    } else if (arg === "--no-write") {
      opts.writeReport = false;
    } else if (arg === "--json") {
      opts.jsonOut = true;
    }
  }
  return opts;
}

/**
 * Naive keyword-overlap baseline (illustrates why standard search/LLM title matching fails
 * on accessory traps, sibling models, bare-tool kits, and fake MSRP discounts).
 */
function naiveBaselineClassify(query, offer) {
  const qTokens = (query || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !["the", "and", "for", "with", "inch", "refurbished"].includes(t));
  const titleLower = (offer.title || "").toLowerCase();
  const matched = qTokens.filter((t) => titleLower.includes(t)).length;
  const overlap = qTokens.length > 0 ? matched / qTokens.length : 0;

  if (/\b(?:replacement|for\s+parts|empty\s+box)\b/i.test(titleLower)) {
    return {
      verdict: "accessory_trap",
      normalizedCondition: "new",
      confidence: 0.6,
      reasons: ["naive_keyword_accessory"],
    };
  }
  if (overlap >= 0.5) {
    return {
      verdict: "exact_match",
      normalizedCondition: offer.claimedCondition === "refurbished" ? "seller_refurbished" : "new",
      confidence: overlap,
      reasons: ["naive_token_overlap"],
    };
  }
  return {
    verdict: "sibling_mismatch",
    normalizedCondition: "new",
    confidence: 0.5,
    reasons: ["naive_low_overlap"],
  };
}

export function loadAllBenchmarkCases() {
  const files = readdirSync(CASES_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort();
  const allCases = [];
  const categories = [];
  for (const file of files) {
    const raw = JSON.parse(readFileSync(join(CASES_DIR, file), "utf8"));
    categories.push({
      id: raw.category,
      label: raw.categoryLabel,
      file,
      count: raw.cases.length,
    });
    for (const c of raw.cases) {
      allCases.push(c);
    }
  }
  return { allCases, categories };
}

export function evaluateClassifier(classifyFn, cases) {
  let total = 0;
  let exactVerdictCorrect = 0;
  let conditionCorrect = 0;

  // Binary trap-blocking metrics (Positive = TRAP / non-exact_match, Negative = valid exact_match)
  let tpTrap = 0;
  let fpTrap = 0; // Valid exact_match falsely rejected!
  let tnExact = 0;
  let fnTrap = 0; // Real trap leaked through as exact_match!

  // Accessory + Sibling specific blocking precision/recall
  let accSibTp = 0;
  let accSibFp = 0;
  let accSibFn = 0;

  // Fake MSRP discount specific tracking
  let fakeMsrpTotal = 0;
  let fakeMsrpCaught = 0;

  const perCategory = new Map();
  const perVerdict = new Map();
  const failures = [];

  for (const v of VERDICTS) {
    perVerdict.set(v, { expected: 0, correct: 0, predicted: 0 });
  }

  for (const tc of cases) {
    total += 1;
    const res = classifyFn(tc.query, tc.offer);
    const predVerdict = res.verdict;
    const predCond = res.normalizedCondition;

    if (!perCategory.has(tc.category)) {
      perCategory.set(tc.category, {
        total: 0,
        correct: 0,
        exactTotal: 0,
        exactFalseRejects: 0,
        trapsTotal: 0,
        trapsBlocked: 0,
      });
    }
    const catStat = perCategory.get(tc.category);
    catStat.total += 1;

    const expVStat = perVerdict.get(tc.expectedVerdict);
    if (expVStat) expVStat.expected += 1;
    const predVStat = perVerdict.get(predVerdict);
    if (predVStat) predVStat.predicted += 1;

    if (predVerdict === tc.expectedVerdict) {
      exactVerdictCorrect += 1;
      catStat.correct += 1;
      if (expVStat) expVStat.correct += 1;
    } else {
      failures.push({
        id: tc.id,
        category: tc.category,
        familyId: tc.familyId,
        subType: tc.subType,
        query: tc.query,
        title: tc.offer.title,
        expected: tc.expectedVerdict,
        predicted: predVerdict,
        reasons: res.reasons || [],
      });
    }

    if (predCond === tc.expectedNormalizedCondition) {
      conditionCorrect += 1;
    }

    const isExpectedTrap = tc.expectedVerdict !== "exact_match";
    const isPredictedTrap = predVerdict !== "exact_match";

    if (isExpectedTrap) {
      catStat.trapsTotal += 1;
      if (isPredictedTrap) {
        tpTrap += 1;
        catStat.trapsBlocked += 1;
      } else {
        fnTrap += 1;
      }
    } else {
      catStat.exactTotal += 1;
      if (isPredictedTrap) {
        fpTrap += 1;
        catStat.exactFalseRejects += 1;
      } else {
        tnExact += 1;
      }
    }

    const isAccOrSibExpected =
      tc.expectedVerdict === "accessory_trap" || tc.expectedVerdict === "sibling_mismatch";
    const isAccOrSibPredicted =
      predVerdict === "accessory_trap" || predVerdict === "sibling_mismatch";

    if (isAccOrSibExpected && isAccOrSibPredicted) accSibTp += 1;
    else if (!isAccOrSibExpected && isAccOrSibPredicted) accSibFp += 1;
    else if (isAccOrSibExpected && !isAccOrSibPredicted) accSibFn += 1;

    if (tc.subType === "fake_msrp_discount") {
      fakeMsrpTotal += 1;
      if (predVerdict === "condition_trap") fakeMsrpCaught += 1;
    }
  }

  const overallAccuracy = total > 0 ? exactVerdictCorrect / total : 0;
  const conditionAccuracy = total > 0 ? conditionCorrect / total : 0;
  const trapPrecision = tpTrap + fpTrap > 0 ? tpTrap / (tpTrap + fpTrap) : 0;
  const trapRecall = tpTrap + fnTrap > 0 ? tpTrap / (tpTrap + fnTrap) : 0;
  const trapF1 = trapPrecision + trapRecall > 0 ? (2 * trapPrecision * trapRecall) / (trapPrecision + trapRecall) : 0;
  const falsePositiveRate = fpTrap + tnExact > 0 ? fpTrap / (fpTrap + tnExact) : 0;

  const accSibPrecision = accSibTp + accSibFp > 0 ? accSibTp / (accSibTp + accSibFp) : 0;
  const accSibRecall = accSibTp + accSibFn > 0 ? accSibTp / (accSibTp + accSibFn) : 0;
  const accSibF1 =
    accSibPrecision + accSibRecall > 0 ? (2 * accSibPrecision * accSibRecall) / (accSibPrecision + accSibRecall) : 0;

  return {
    total,
    exactVerdictCorrect,
    conditionCorrect,
    overallAccuracy,
    conditionAccuracy,
    trapBlocking: {
      tp: tpTrap,
      fp: fpTrap,
      tn: tnExact,
      fn: fnTrap,
      precision: trapPrecision,
      recall: trapRecall,
      f1: trapF1,
      falsePositiveRate,
    },
    accessoryAndSiblingBlocking: {
      tp: accSibTp,
      fp: accSibFp,
      fn: accSibFn,
      precision: accSibPrecision,
      recall: accSibRecall,
      f1: accSibF1,
    },
    fakeMsrpTraps: {
      total: fakeMsrpTotal,
      caught: fakeMsrpCaught,
      recall: fakeMsrpTotal > 0 ? fakeMsrpCaught / fakeMsrpTotal : 0,
    },
    perCategory: Object.fromEntries(perCategory.entries()),
    perVerdict: Object.fromEntries(perVerdict.entries()),
    failures,
  };
}

function pct(n) {
  return `${(n * 100).toFixed(2)}%`;
}

function renderReportMarkdown({ engineName, durationMs, categories, stats, engineMetrics, baselineMetrics }) {
  const catRows = categories
    .map((c) => {
      const m = engineMetrics.perCategory[c.id];
      const acc = m ? pct(m.correct / m.total) : "0.00%";
      const trapBlock = m && m.trapsTotal > 0 ? pct(m.trapsBlocked / m.trapsTotal) : "N/A";
      const fp = m ? m.exactFalseRejects : 0;
      return `| ${c.label} (\`${c.id}\`) | ${c.count} | ${m?.correct ?? 0}/${m?.total ?? 0} | **${acc}** | ${trapBlock} | ${fp} |`;
    })
    .join("\n");

  const verdictRows = VERDICTS.map((v) => {
    const m = engineMetrics.perVerdict[v];
    const rec = m.expected > 0 ? pct(m.correct / m.expected) : "N/A";
    const prec = m.predicted > 0 ? pct(m.correct / m.predicted) : "N/A";
    const f1 =
      m.expected > 0 && m.predicted > 0 && m.correct > 0
        ? pct((2 * (m.correct / m.predicted) * (m.correct / m.expected)) / (m.correct / m.predicted + m.correct / m.expected))
        : "0.00%";
    return `| \`${v}\` | ${m.expected} | ${m.predicted} | ${m.correct} | **${prec}** | **${rec}** | **${f1}** |`;
  }).join("\n");

  const failureSection =
    engineMetrics.failures.length === 0
      ? `Zero misclassifications across all ${engineMetrics.total.toLocaleString()} adversarial cases.`
      : engineMetrics.failures
          .slice(0, 20)
          .map(
            (f) =>
              `- \`${f.id}\` (${f.category} / ${f.subType}): expected \`${f.expected}\`, got \`${f.predicted}\` — query: "${f.query}" | offer: "${f.title}"`
          )
          .join("\n");

  return `# MidasLoot Open AI Shopping Anti-Mismatch Benchmark — Scorecard Report

> **Benchmark Version**: v1.0.0  
> **Evaluated Engine**: ${engineName}  
> **Knowledge Graph Coverage**: ${stats.categoryCount} US Retail Categories · ${stats.familyCount} Flagship Product Families · ${stats.totalSiblingConflictRules} Sibling Conflict Rules  
> **Total Adversarial Test Cases**: **${engineMetrics.total.toLocaleString()}** (zero network calls · executed in **${durationMs} ms**)

---

## 1. Executive Summary (MidasLoot SKU Graph vs. Naive Keyword Baseline)

| Metric | MidasLoot SKU Knowledge Graph | Naive Keyword Baseline | Delta |
| :--- | :---: | :---: | :---: |
| **Overall 6-Class Verdict Accuracy** | **${pct(engineMetrics.overallAccuracy)}** (${engineMetrics.exactVerdictCorrect}/${engineMetrics.total}) | ${pct(baselineMetrics.overallAccuracy)} (${baselineMetrics.exactVerdictCorrect}/${baselineMetrics.total}) | **+${((engineMetrics.overallAccuracy - baselineMetrics.overallAccuracy) * 100).toFixed(2)} pts** |
| **Trap-Blocking Precision** | **${pct(engineMetrics.trapBlocking.precision)}** | ${pct(baselineMetrics.trapBlocking.precision)} | **+${((engineMetrics.trapBlocking.precision - baselineMetrics.trapBlocking.precision) * 100).toFixed(2)} pts** |
| **Trap-Blocking Recall** | **${pct(engineMetrics.trapBlocking.recall)}** | ${pct(baselineMetrics.trapBlocking.recall)} | **+${((engineMetrics.trapBlocking.recall - baselineMetrics.trapBlocking.recall) * 100).toFixed(2)} pts** |
| **Trap-Blocking F1 Score** | **${pct(engineMetrics.trapBlocking.f1)}** | ${pct(baselineMetrics.trapBlocking.f1)} | **+${((engineMetrics.trapBlocking.f1 - baselineMetrics.trapBlocking.f1) * 100).toFixed(2)} pts** |
| **False Positive Rate (Valid Exact Matches Rejected)** | **${pct(engineMetrics.trapBlocking.falsePositiveRate)}** (${engineMetrics.trapBlocking.fp}/${engineMetrics.trapBlocking.fp + engineMetrics.trapBlocking.tn}) | ${pct(baselineMetrics.trapBlocking.falsePositiveRate)} (${baselineMetrics.trapBlocking.fp}/${baselineMetrics.trapBlocking.fp + baselineMetrics.trapBlocking.tn}) | **${((engineMetrics.trapBlocking.falsePositiveRate - baselineMetrics.trapBlocking.falsePositiveRate) * 100).toFixed(2)} pts** |
| **Accessory & Sibling Trap Precision** | **${pct(engineMetrics.accessoryAndSiblingBlocking.precision)}** | ${pct(baselineMetrics.accessoryAndSiblingBlocking.precision)} | **+${((engineMetrics.accessoryAndSiblingBlocking.precision - baselineMetrics.accessoryAndSiblingBlocking.precision) * 100).toFixed(2)} pts** |
| **5-Tier Condition Normalization Accuracy** | **${pct(engineMetrics.conditionAccuracy)}** (${engineMetrics.conditionCorrect}/${engineMetrics.total}) | ${pct(baselineMetrics.conditionAccuracy)} (${baselineMetrics.conditionCorrect}/${baselineMetrics.total}) | **+${((engineMetrics.conditionAccuracy - baselineMetrics.conditionAccuracy) * 100).toFixed(2)} pts** |
| **Fake-MSRP Discount Trap Detection** | **${pct(engineMetrics.fakeMsrpTraps.recall)}** (${engineMetrics.fakeMsrpTraps.caught}/${engineMetrics.fakeMsrpTraps.total}) | ${pct(baselineMetrics.fakeMsrpTraps.recall)} (${baselineMetrics.fakeMsrpTraps.caught}/${baselineMetrics.fakeMsrpTraps.total}) | **+${((engineMetrics.fakeMsrpTraps.recall - baselineMetrics.fakeMsrpTraps.recall) * 100).toFixed(2)} pts** |

---

## 2. Per-Verdict Precision, Recall & F1 Breakdown

| Verdict Class | Expected | Predicted | Correct | Precision | Recall | F1 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
${verdictRows}

---

## 3. Per-Category Breakdown (All 12 US Shopping Categories)

| Category | Cases | Correct | Accuracy | Trap Block Rate | Exact-Match False Rejects |
| :--- | :---: | :---: | :---: | :---: | :---: |
${catRows}

---

## 4. Misclassifications Audit

${failureSection}

---

## 5. Reproducibility

Run the full offline benchmark locally in under 1 second (zero API keys, zero network calls):

\`\`\`bash
node benchmark/runner.mjs
\`\`\`

Benchmark your own AI shopping agent or custom SKU matcher:

\`\`\`bash
node benchmark/runner.mjs --adapter ./my-matcher.mjs --no-write
\`\`\`
`;
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  const t0 = performance.now();

  let engineModule;
  let engineName;
  if (opts.adapterPath) {
    engineModule = await import(pathToFileURL(opts.adapterPath).href);
    engineName = `Custom Adapter (${opts.adapterPath})`;
  } else {
    engineModule = await import(pathToFileURL(join(__dirname, "reference-classifier.mjs")).href);
    engineName = "MidasLoot Deterministic SKU Anti-Mismatch Knowledge Graph (v1.0)";
  }

  const classifyFn = engineModule.classifyOfferAgainstQuery || engineModule.default;
  if (typeof classifyFn !== "function") {
    throw new Error("Engine adapter must export `classifyOfferAgainstQuery(query, offer)` or default function.");
  }

  const stats = engineModule.SKU_KNOWLEDGE_GRAPH_STATS || {
    categoryCount: 12,
    familyCount: 88,
    totalSiblingConflictRules: 0,
  };

  const { allCases, categories } = loadAllBenchmarkCases();
  const engineMetrics = evaluateClassifier(classifyFn, allCases);
  const baselineMetrics = evaluateClassifier(naiveBaselineClassify, allCases);
  const durationMs = Math.max(1, Math.round(performance.now() - t0));

  if (opts.writeReport) {
    const md = renderReportMarkdown({
      engineName,
      durationMs,
      categories,
      stats,
      engineMetrics,
      baselineMetrics,
    });
    writeFileSync(REPORT_PATH, md, "utf8");
  }

  if (opts.jsonOut) {
    console.log(JSON.stringify({ durationMs, engineMetrics, baselineMetrics }, null, 2));
    return;
  }

  console.log(`\nMidasLoot Open AI Shopping Anti-Mismatch Benchmark v1.0`);
  console.log(`=======================================================`);
  console.log(`Engine:      ${engineName}`);
  console.log(`Dataset:     ${engineMetrics.total} cases across ${categories.length} US retail categories`);
  console.log(`Runtime:     ${durationMs} ms (offline, 0 network calls)\n`);
  console.log(`Overall 6-Class Accuracy:      ${pct(engineMetrics.overallAccuracy)} (${engineMetrics.exactVerdictCorrect}/${engineMetrics.total})`);
  console.log(`5-Tier Condition Accuracy:     ${pct(engineMetrics.conditionAccuracy)} (${engineMetrics.conditionCorrect}/${engineMetrics.total})`);
  console.log(`Trap-Blocking Precision:       ${pct(engineMetrics.trapBlocking.precision)}`);
  console.log(`Trap-Blocking Recall:          ${pct(engineMetrics.trapBlocking.recall)}`);
  console.log(`Trap-Blocking F1:              ${pct(engineMetrics.trapBlocking.f1)}`);
  console.log(`False Positive Rate (Exact):   ${pct(engineMetrics.trapBlocking.falsePositiveRate)} (${engineMetrics.trapBlocking.fp} false rejects)`);
  console.log(`Accessory/Sibling Precision:   ${pct(engineMetrics.accessoryAndSiblingBlocking.precision)}`);
  console.log(`Fake-MSRP Discount Detection:  ${pct(engineMetrics.fakeMsrpTraps.recall)} (${engineMetrics.fakeMsrpTraps.caught}/${engineMetrics.fakeMsrpTraps.total})`);
  console.log(`Naive Keyword Baseline Acc:    ${pct(baselineMetrics.overallAccuracy)}`);

  if (engineMetrics.failures.length > 0) {
    console.log(`\nFailures (${engineMetrics.failures.length}):`);
    for (const f of engineMetrics.failures.slice(0, 15)) {
      console.log(`  - [${f.id}] expected=${f.expected} got=${f.predicted} | q="${f.query}" | offer="${f.title}" | reasons=${f.reasons.join(",")}`);
    }
  }
  if (opts.writeReport) {
    console.log(`\nUpdated scorecard: benchmark/REPORT.md`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
