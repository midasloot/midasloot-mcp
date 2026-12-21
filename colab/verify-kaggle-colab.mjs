#!/usr/bin/env node
/**
 * Automated Validator for MidasLoot Kaggle 1,251-Case Dataset Package & Google Colab Showcase.
 *
 * Verifies:
 *   1. `benchmark/kaggle/export_kaggle_dataset.mjs` runs cleanly and deterministically.
 *   2. `midasloot_sku_mismatch_1251.csv` is valid RFC-4180 CSV with EXACT 1,251 rows + header
 *      and 0 missing required columns.
 *   3. `midasloot_sku_mismatch_1251.jsonl` has EXACT 1,251 valid JSON lines matching CSV IDs 1:1.
 *   4. `summary_stats.json` matches 1,251 cases, 12 categories, 88 flagship families, 88 fake-MSRP traps.
 *   5. `dataset-metadata.json` conforms to official Kaggle Datasets API v1 schema with MIT license,
 *      links to midasloot.com & github.com/midasloot/midasloot-mcp, and verbatim FTC Consumer Covenant.
 *   6. BOTH `.ipynb` files (`benchmark/kaggle/midasloot_kaggle_starter.ipynb` and
 *      `colab/MidasLoot_4Tier_Butler_and_1251_SKU_Benchmark.ipynb`) are valid nbformat 4 JSON and
 *      EVERY Python code cell passes Python `ast.parse()` AND `py_compile` with 0 syntax errors.
 *   7. Zero private leaks (`scanPublicContent` parity when run in monorepo + standalone zero-leak scan)
 *      and strict verbatim FTC Consumer Covenant (`targeting up to 90% through our growth phase`, zero `[Sponsored]`).
 *
 * Usage:
 *   node colab/verify-kaggle-colab.mjs
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const KAGGLE_DIR = join(ROOT, "benchmark", "kaggle");
const PACKAGE_DIR = join(KAGGLE_DIR, "package");
const COLAB_DIR = __dirname;

const REQUIRED_FTC_PHRASE = "targeting up to 90% through our growth phase";
const REQUIRED_AMAZON_DISCLOSURE = "As an Amazon Associate I earn from qualifying purchases.";
const REQUIRED_COLAB_BADGE_URL =
  "https://colab.research.google.com/github/midasloot/midasloot-mcp/blob/main/colab/MidasLoot_4Tier_Butler_and_1251_SKU_Benchmark.ipynb";
const REQUIRED_CSV_COLUMNS = [
  "id",
  "category",
  "category_label",
  "family_id",
  "query",
  "offer_title",
  "item_price_usd",
  "expected_verdict",
  "is_trap",
  "expected_normalized_condition",
  "sub_type",
];

const BANNED_FTC_PATTERNS = [
  { label: "Rigid unconditional 90% promise", re: /\b90%\s+forever\b|\bguaranteed\s+90%\b/i },
  { label: "100% reinvestment overclaim", re: /\b100%\s+reinvest/i },
  { label: "Forbidden [Sponsored] label", re: /\[Sponsored\]/i },
];

const ALLOWED_EMAIL_DOMAINS = new Set([
  "midasloot.com",
  "users.noreply.github.com",
  "example.com",
  "example.org",
]);

const STANDALONE_SECRET_PREFIXES = [
  ["gh", "o_"].join(""),
  ["gh", "p_"].join(""),
  ["gh", "u_"].join(""),
  ["gh", "s_"].join(""),
  ["gh", "r_"].join(""),
  ["github", "_pat_"].join(""),
  ["sk", "-proj-"].join(""),
  ["sk", "-ant-"].join(""),
  ["sk", "_live_"].join(""),
  ["sk", "_test_"].join(""),
  ["AI", "za"].join(""),
  ["AK", "IA"].join(""),
];

const STANDALONE_LEAK_RULES = [
  {
    label: "API key or cloud credential literal",
    re: new RegExp(`\\b(?:${STANDALONE_SECRET_PREFIXES.join("|")})[A-Za-z0-9_-]{16,}\\b`),
  },
  {
    label: "Bearer token literal",
    re: /Authorization\s*[:=]\s*["']?Bearer\s+[A-Za-z0-9._~+/-]{12,}|\bBearer\s+[A-Za-z0-9._~+/-]{24,}/,
  },
  {
    label: "Private key PEM block",
    re: new RegExp(["-----BEGIN ", "(?:RSA |EC |DSA |OPENSSH |PGP )?", "PRIVATE KEY-----"].join("")),
  },
  {
    label: "JWT literal",
    re: new RegExp(["\\bey", "J[A-Za-z0-9_-]{10,}\\.ey", "J[A-Za-z0-9_-]{10,}\\.[A-Za-z0-9_-]{10,}\\b"].join("")),
  },
  {
    label: "Local Windows user path",
    re: /[A-Za-z]:\\Users\\[^\\\s]+/i,
  },
  {
    label: "Private LAN IPv4 address",
    re: /\b192\.168\.\d{1,3}\.\d{1,3}\b/,
  },
];

const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g;

const failures = [];
const checks = [];

function pass(msg) {
  checks.push(`PASS: ${msg}`);
}

function fail(msg) {
  failures.push(`FAIL: ${msg}`);
}

/**
 * Strict RFC-4180 CSV parser supporting quoted fields, embedded commas, escaped quotes, and CRLF/LF.
 */
function parseRfc4180Csv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  let i = 0;

  while (i < text.length) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
        } else {
          inQuotes = false;
          i += 1;
        }
      } else {
        field += ch;
        i += 1;
      }
    } else {
      if (ch === '"') {
        if (field.length > 0) {
          throw new Error(`Malformed quote inside unquoted CSV field at offset ${i}`);
        }
        inQuotes = true;
        i += 1;
      } else if (ch === ",") {
        row.push(field);
        field = "";
        i += 1;
      } else if (ch === "\r" || ch === "\n") {
        if (ch === "\r" && text[i + 1] === "\n") i += 2;
        else i += 1;
        row.push(field);
        field = "";
        rows.push(row);
        row = [];
      } else {
        field += ch;
        i += 1;
      }
    }
  }
  if (inQuotes) {
    throw new Error("Unterminated quoted field in CSV");
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function collectFiles(dir, acc = []) {
  for (const entry of readdirSync(dir).sort((a, b) => a.localeCompare(b, "en"))) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) collectFiles(full, acc);
    else acc.push(full);
  }
  return acc;
}

function validateNotebook(nbPath, label, extraRequiredSubstrings = []) {
  if (!existsSync(nbPath)) {
    fail(`${label}: file missing at ${nbPath}`);
    return;
  }
  let nb;
  try {
    nb = JSON.parse(readFileSync(nbPath, "utf8"));
  } catch (err) {
    fail(`${label}: invalid JSON (${err.message})`);
    return;
  }

  if (nb.nbformat !== 4) {
    fail(`${label}: expected nbformat=4, got ${nb.nbformat}`);
  }
  if (!Array.isArray(nb.cells) || nb.cells.length === 0) {
    fail(`${label}: missing or empty cells array`);
    return;
  }
  if (!nb.metadata || typeof nb.metadata !== "object") {
    fail(`${label}: missing metadata object`);
  }

  const codeCells = [];
  const fullTextParts = [];

  for (let idx = 0; idx < nb.cells.length; idx++) {
    const cell = nb.cells[idx];
    const src = Array.isArray(cell.source) ? cell.source.join("") : String(cell.source ?? "");
    fullTextParts.push(src);
    if (cell.cell_type === "code") {
      codeCells.push({ index: idx, id: cell.id || `cell_${idx}`, code: src });
    }
  }

  const fullText = fullTextParts.join("\n");
  if (!fullText.includes(REQUIRED_FTC_PHRASE)) {
    fail(`${label}: missing verbatim FTC Consumer Covenant phrase "${REQUIRED_FTC_PHRASE}"`);
  }
  if (!fullText.includes(REQUIRED_AMAZON_DISCLOSURE)) {
    fail(`${label}: missing Amazon Associate disclosure`);
  }
  for (const needle of extraRequiredSubstrings) {
    if (!fullText.includes(needle)) {
      fail(`${label}: missing required content "${needle}"`);
    }
  }

  // Validate every Python code cell using BOTH ast.parse() and py_compile
  const pyValidator = [
    "import ast, json, os, py_compile, sys, tempfile",
    "cells = json.loads(sys.stdin.read())",
    "errors = []",
    "with tempfile.TemporaryDirectory() as tmpdir:",
    "    for idx, c in enumerate(cells):",
    "        code = c['code']",
    "        try:",
    "            ast.parse(code, filename=c['id'])",
    "            py_path = os.path.join(tmpdir, f'cell_{idx}.py')",
    "            pyc_path = os.path.join(tmpdir, f'cell_{idx}.pyc')",
    "            with open(py_path, 'w', encoding='utf-8') as f:",
    "                f.write(code)",
    "            py_compile.compile(py_path, cfile=pyc_path, doraise=True)",
    "        except Exception as exc:",
    "            errors.append(f\"{c['id']}: {exc}\")",
    "if errors:",
    "    print('\\n'.join(errors), file=sys.stderr)",
    "    sys.exit(1)",
    "print(f'OK:{len(cells)}')",
  ].join("\n");

  const pyRes = spawnSync("python", ["-c", pyValidator], {
    input: JSON.stringify(codeCells),
    encoding: "utf8",
  });

  if (pyRes.status !== 0) {
    fail(`${label}: Python syntax/py_compile failed:\n${pyRes.stderr || pyRes.stdout || pyRes.error}`);
  } else {
    pass(`${label}: valid nbformat 4 JSON (${nb.cells.length} cells, ${codeCells.length} Python code cells passed ast.parse & py_compile)`);
  }
}

async function loadMonorepoScanner() {
  const relParts = ["scripts", ["build", "public", "release.mjs"].join("-")];
  const candidate = join(ROOT, ...relParts);
  if (!existsSync(candidate)) return null;
  const mod = await import(pathToFileURL(candidate).href);
  return typeof mod.scanPublicContent === "function" ? mod.scanPublicContent : null;
}

function runStandaloneLeakScan(relPath, content) {
  const out = [];
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNo = i + 1;
    for (const rule of STANDALONE_LEAK_RULES) {
      if (rule.re.test(line)) {
        out.push(`[LEAK: ${rule.label}] in ${relPath}:${lineNo}`);
      }
    }
    EMAIL_RE.lastIndex = 0;
    let m;
    while ((m = EMAIL_RE.exec(line)) !== null) {
      const domain = (m[1] || "").toLowerCase();
      if (!ALLOWED_EMAIL_DOMAINS.has(domain)) {
        out.push(`[LEAK: Unauthorized email domain ${domain}] in ${relPath}:${lineNo}`);
      }
    }
  }
  return out;
}

async function main() {
  // 1. Run Kaggle exporter script cleanly
  const exporterPath = join(KAGGLE_DIR, "export_kaggle_dataset.mjs");
  try {
    execFileSync(process.execPath, [exporterPath], { cwd: ROOT, stdio: "pipe", encoding: "utf8" });
    pass("export_kaggle_dataset.mjs ran cleanly with exit code 0");
  } catch (err) {
    fail(`export_kaggle_dataset.mjs failed: ${err.stderr || err.message}`);
  }

  // 2. Validate CSV (RFC-4180, exact 1,251 rows + header, 0 missing required columns)
  const csvPath = join(PACKAGE_DIR, "midasloot_sku_mismatch_1251.csv");
  const csvIds = [];
  if (!existsSync(csvPath)) {
    fail(`Missing CSV export at ${csvPath}`);
  } else {
    try {
      const rawCsv = readFileSync(csvPath, "utf8");
      const parsed = parseRfc4180Csv(rawCsv);
      const header = parsed[0] || [];
      const dataRows = parsed.slice(1);
      if (dataRows.length !== 1251) {
        fail(`CSV row count mismatch: expected 1251, got ${dataRows.length}`);
      }
      const colIndex = Object.fromEntries(header.map((h, i) => [h, i]));
      let missingRequired = 0;
      let widthMismatch = 0;
      const seenIds = new Set();

      for (const reqCol of REQUIRED_CSV_COLUMNS) {
        if (colIndex[reqCol] === undefined) {
          fail(`CSV header missing required column "${reqCol}"`);
        }
      }

      for (let r = 0; r < dataRows.length; r++) {
        const row = dataRows[r];
        if (row.length !== header.length) widthMismatch += 1;
        for (const reqCol of REQUIRED_CSV_COLUMNS) {
          const val = row[colIndex[reqCol]];
          if (val === undefined || val === null || String(val).trim() === "") {
            missingRequired += 1;
          }
        }
        const idVal = row[colIndex.id];
        csvIds.push(idVal);
        seenIds.add(idVal);
      }

      if (widthMismatch > 0) fail(`CSV column-width mismatch in ${widthMismatch} rows`);
      if (missingRequired > 0) fail(`CSV missing required cell values: ${missingRequired}`);
      if (seenIds.size !== 1251) fail(`CSV unique ID count mismatch: expected 1251, got ${seenIds.size}`);

      if (dataRows.length === 1251 && widthMismatch === 0 && missingRequired === 0 && seenIds.size === 1251) {
        pass(`midasloot_sku_mismatch_1251.csv: valid RFC-4180 CSV, exact 1,251 rows x ${header.length} cols, 0 missing required values`);
      }
    } catch (err) {
      fail(`CSV parse error: ${err.message}`);
    }
  }

  // 3. Validate JSONL (exact 1,251 valid JSON lines matching CSV IDs 1:1)
  const jsonlPath = join(PACKAGE_DIR, "midasloot_sku_mismatch_1251.jsonl");
  if (!existsSync(jsonlPath)) {
    fail(`Missing JSONL export at ${jsonlPath}`);
  } else {
    const lines = readFileSync(jsonlPath, "utf8").trimEnd().split("\n");
    if (lines.length !== 1251) {
      fail(`JSONL line count mismatch: expected 1251, got ${lines.length}`);
    } else {
      let jsonlErrors = 0;
      let idMismatches = 0;
      for (let i = 0; i < lines.length; i++) {
        try {
          const obj = JSON.parse(lines[i]);
          if (csvIds[i] && obj.id !== csvIds[i]) idMismatches += 1;
        } catch {
          jsonlErrors += 1;
        }
      }
      if (jsonlErrors > 0) fail(`JSONL had ${jsonlErrors} invalid JSON lines`);
      if (idMismatches > 0) fail(`JSONL had ${idMismatches} ID order mismatches vs CSV`);
      if (jsonlErrors === 0 && idMismatches === 0) {
        pass("midasloot_sku_mismatch_1251.jsonl: exact 1,251 valid JSON lines aligned 1:1 with CSV");
      }
    }
  }

  // 4. Validate summary_stats.json
  const statsPath = join(PACKAGE_DIR, "summary_stats.json");
  if (!existsSync(statsPath)) {
    fail(`Missing summary_stats.json at ${statsPath}`);
  } else {
    const stats = JSON.parse(readFileSync(statsPath, "utf8"));
    const verdictSum = Object.values(stats.verdictCounts || {}).reduce((a, b) => a + b, 0);
    const condSum = Object.values(stats.conditionCounts || {}).reduce((a, b) => a + b, 0);
    if (
      stats.totalCases !== 1251 ||
      stats.categoryCount !== 12 ||
      stats.flagshipFamilyCount !== 88 ||
      stats.fakeMsrpTrapCount !== 88 ||
      verdictSum !== 1251 ||
      condSum !== 1251
    ) {
      fail(
        `summary_stats.json mismatch: total=${stats.totalCases}, cats=${stats.categoryCount}, families=${stats.flagshipFamilyCount}, fakeMsrp=${stats.fakeMsrpTrapCount}, vSum=${verdictSum}, cSum=${condSum}`
      );
    } else {
      pass("summary_stats.json: 1,251 cases, 12 categories, 88 flagship families, 88 fake-MSRP traps verified");
    }
  }

  // 5. Validate dataset-metadata.json against official Kaggle Datasets API schema
  const metaPath = join(PACKAGE_DIR, "dataset-metadata.json");
  if (!existsSync(metaPath)) {
    fail(`Missing dataset-metadata.json at ${metaPath}`);
  } else {
    const meta = JSON.parse(readFileSync(metaPath, "utf8"));
    const titleLen = (meta.title || "").length;
    const subLen = (meta.subtitle || "").length;
    const hasMit = Array.isArray(meta.licenses) && meta.licenses.some((l) => l && l.name === "MIT");
    const desc = String(meta.description || "");

    if (titleLen < 6 || titleLen > 50) fail(`Kaggle title length must be 6..50 chars, got ${titleLen}`);
    if (meta.id !== "midasloot/ai-shopping-sku-mismatch-benchmark") fail(`Unexpected Kaggle dataset id: ${meta.id}`);
    if (subLen < 20 || subLen > 80) fail(`Kaggle subtitle length must be 20..80 chars, got ${subLen}`);
    if (!hasMit) fail("dataset-metadata.json must include MIT license");
    if (!Array.isArray(meta.keywords) || meta.keywords.length === 0) fail("dataset-metadata.json must include keywords");
    if (!desc.includes("https://midasloot.com")) fail("dataset-metadata.json description missing https://midasloot.com");
    if (!desc.includes("https://github.com/midasloot/midasloot-mcp")) {
      fail("dataset-metadata.json description missing GitHub repository link");
    }
    if (!desc.includes(REQUIRED_FTC_PHRASE)) {
      fail("dataset-metadata.json description missing verbatim FTC Consumer Covenant");
    }
    if (!desc.includes(REQUIRED_AMAZON_DISCLOSURE)) {
      fail("dataset-metadata.json description missing Amazon Associate disclosure");
    }
    pass(`dataset-metadata.json: valid Kaggle v1 metadata (title=${titleLen}ch, subtitle=${subLen}ch, MIT, verbatim Covenant)`);
  }

  // 6. Validate BOTH .ipynb files (nbformat 4 + Python ast.parse & py_compile)
  validateNotebook(
    join(KAGGLE_DIR, "midasloot_kaggle_starter.ipynb"),
    "benchmark/kaggle/midasloot_kaggle_starter.ipynb",
    ["midasloot_sku_mismatch_1251.csv", "naive_keyword_baseline", "structured_rule_classifier", "my_custom_classifier"]
  );
  validateNotebook(
    join(COLAB_DIR, "MidasLoot_4Tier_Butler_and_1251_SKU_Benchmark.ipynb"),
    "colab/MidasLoot_4Tier_Butler_and_1251_SKU_Benchmark.ipynb",
    [
      REQUIRED_COLAB_BADGE_URL,
      "https://mcp.midasloot.com/mcp",
      "do_you_really_need_it",
      "check_deal",
      "evaluate_repair_vs_replace",
      "detect_fake_msrp_discount",
      "https://midasloot.com/tools",
    ]
  );

  // 7. Zero-Leak Gate (monorepo scanPublicContent parity + standalone scanner + banned FTC check)
  const monorepoScanner = await loadMonorepoScanner();
  const filesToScan = [...collectFiles(KAGGLE_DIR), ...collectFiles(COLAB_DIR)];
  const leakViolations = [];
  const ftcViolations = [];

  for (const fullPath of filesToScan) {
    const relPath = relative(ROOT, fullPath).replace(/\\/g, "/");
    const content = readFileSync(fullPath, "utf8");
    const isThisValidator = resolve(fullPath) === fileURLToPath(import.meta.url);

    if (monorepoScanner) {
      leakViolations.push(...monorepoScanner(relPath, content));
    }
    leakViolations.push(...runStandaloneLeakScan(relPath, content));

    if (!isThisValidator) {
      for (const rule of BANNED_FTC_PATTERNS) {
        if (rule.re.test(content)) {
          ftcViolations.push(`[FTC VIOLATION: ${rule.label}] in ${relPath}`);
        }
      }
    }
  }

  if (leakViolations.length > 0) {
    fail(`Zero-Leak Gate detected ${leakViolations.length} violations:\n  ${leakViolations.join("\n  ")}`);
  } else {
    const mode = monorepoScanner ? "monorepo scanPublicContent + standalone" : "standalone";
    pass(`Zero-Leak Gate (${mode}): 0 leaks across ${filesToScan.length} files in benchmark/kaggle/ and colab/`);
  }

  if (ftcViolations.length > 0) {
    fail(`FTC Covenant check failed:\n  ${ftcViolations.join("\n  ")}`);
  } else {
    pass("FTC Consumer Covenant guard: 0 banned claims ([Sponsored], rigid 90% promises) across all files");
  }

  // 8. Informational local Kaggle credentials status (never fabricates credentials!)
  const kaggleJsonPath = join(homedir(), ".kaggle", "kaggle.json");
  const hasKaggleJson = existsSync(kaggleJsonPath);

  console.log("\nMidasLoot Kaggle + Colab Verification Report");
  console.log("============================================");
  for (const c of checks) console.log(`  [OK] ${c}`);
  console.log(`  [INFO] Local Kaggle API credentials (~/.kaggle/kaggle.json): ${hasKaggleJson ? "FOUND" : "NOT PRESENT (package is 100% Web Drag-and-Drop & CLI ready)"}`);

  if (failures.length > 0) {
    console.error("\nVerification FAILED:");
    for (const f of failures) console.error(`  [ERR] ${f}`);
    process.exit(1);
  }
  console.log(`\nALL ${checks.length} CHECKS PASSED (0 errors, 0 leaks).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
