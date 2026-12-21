#!/usr/bin/env node
/**
 * Automated Validator for MidasLoot Official Gemini Shared Gem Recipe (`integrations/gemini-gem/`).
 *
 * Verifies:
 *   1. All required files exist (GEM_INSTRUCTIONS.md, GEM_KNOWLEDGE_PACK.md, README.md).
 *   2. Character length budgets (GEM_INSTRUCTIONS.md <= 8,000 chars; GEM_KNOWLEDGE_PACK.md <= 35,000 chars).
 *   3. Exact Canonical Consumer Covenant FTC wording (`targeting up to 90% through our growth phase`),
 *      all 4 core commitments, and verbatim Amazon Associates disclosure.
 *   4. Gemini consumer web-sandbox readiness (`https://midasloot.com/?q=`, `max_price`,
 *      `https://midasloot.com/tools`, `site:midasloot.com`, 4-Tier Ladder, Dual-Track Anti-Nagging,
 *      and explicit prohibition against complaining about missing Custom MCP).
 *   5. Knowledge pack completeness (all 5 condition tiers, >= 40 distinct `/tools/` calculators,
 *      all 5 SKU trap categories).
 *   6. Zero banned ad/FTC patterns and zero private leaks (`scanPublicContent` parity).
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const GEM_ROOT = __dirname;
const REPO_ROOT = resolve(GEM_ROOT, "..", "..");

const REQUIRED_FTC_PHRASE = "targeting up to 90% through our growth phase";
const REQUIRED_AMAZON_DISCLOSURE = "As an Amazon Associate I earn from qualifying purchases.";
const REQUIRED_COVENANT_HEADLINES = [
  "Free for users, forever.",
  "Lowest-cost need fulfillment first.",
  "Zero merchant ads. Never paid to rank or steer.",
  "Reinvesting for collective buyer power.",
];
const REQUIRED_FILES = ["GEM_INSTRUCTIONS.md", "GEM_KNOWLEDGE_PACK.md", "README.md"];
const REQUIRED_CONDITION_TIERS = [
  "new",
  "open_box",
  "certified_refurbished",
  "seller_refurbished",
  "used_or_parts",
];
const REQUIRED_TRAP_CLASSES = [
  "accessory_trap",
  "sibling_mismatch",
  "bundle_mismatch",
  "condition_trap",
  "cross_category_pollution",
];

const INSTRUCTIONS_MIN_CHARS = 2000;
const INSTRUCTIONS_MAX_CHARS = 8000;
const KNOWLEDGE_MIN_CHARS = 4000;
const KNOWLEDGE_MAX_CHARS = 35000;

const ALLOWED_EMAIL_DOMAINS = new Set([
  "midasloot.com",
  "users.noreply.github.com",
  "example.com",
  "example.org",
]);

const SECRET_PREFIXES = [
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
  ["rk", "_live_"].join(""),
  ["AI", "za"].join(""),
  ["AK", "IA"].join(""),
  ["GOC", "SPX-"].join(""),
];

const STANDALONE_LEAK_RULES = [
  {
    label: "API key or cloud credential literal",
    re: new RegExp(`\\b(?:${SECRET_PREFIXES.join("|")})[A-Za-z0-9_-]{16,}\\b`),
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
    label: "Local Windows absolute user path",
    re: /[A-Za-z]:\\Users\\[^\\\s]+/i,
  },
  {
    label: "Local private IP address",
    re: /\b192\.168\.\d{1,3}\.\d{1,3}\b/,
  },
];

const BANNED_PATTERNS = [
  new RegExp(["\\b90%\\s+", "forever\\b"].join(""), "i"),
  new RegExp(["\\bguaranteed\\s+", "90%\\b"].join(""), "i"),
  new RegExp(["\\b100%\\s+", "reinvest"].join(""), "i"),
  new RegExp(["\\[", "Sponsored", "\\]"].join(""), "i"),
];

function collectFiles(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === ".git" || entry === "node_modules") continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      collectFiles(full, acc);
    } else {
      acc.push(full);
    }
  }
  return acc;
}

async function loadOptionalMonorepoScanner() {
  const candidate = join(REPO_ROOT, "scripts", ["build", "public", "release.mjs"].join("-"));
  if (!existsSync(candidate)) return null;
  try {
    const mod = await import(pathToFileURL(candidate).href);
    return typeof mod.scanPublicContent === "function" ? mod.scanPublicContent : null;
  } catch {
    return null;
  }
}

async function main() {
  const errors = [];
  let instructionsLen = 0;
  let knowledgeLen = 0;
  let distinctToolsCount = 0;
  let covenantCount = 0;

  // 1. Verify required files exist
  for (const rel of REQUIRED_FILES) {
    if (!existsSync(join(GEM_ROOT, rel))) {
      errors.push(`Missing required file: integrations/gemini-gem/${rel}`);
    }
  }

  // 2. Validate GEM_INSTRUCTIONS.md
  const instrPath = join(GEM_ROOT, "GEM_INSTRUCTIONS.md");
  if (existsSync(instrPath)) {
    const text = readFileSync(instrPath, "utf8");
    instructionsLen = text.length;
    if (instructionsLen < INSTRUCTIONS_MIN_CHARS || instructionsLen > INSTRUCTIONS_MAX_CHARS) {
      errors.push(
        `GEM_INSTRUCTIONS.md length (${instructionsLen} chars) out of budget [${INSTRUCTIONS_MIN_CHARS}, ${INSTRUCTIONS_MAX_CHARS}]`
      );
    }
    if (!text.includes("Midas — AI Money-Saving Butler (by MidasLoot)")) {
      errors.push('GEM_INSTRUCTIONS.md: missing Gem title "Midas — AI Money-Saving Butler (by MidasLoot)"');
    }
    if (!text.includes(REQUIRED_FTC_PHRASE)) {
      errors.push(`GEM_INSTRUCTIONS.md: missing exact FTC phrase "${REQUIRED_FTC_PHRASE}"`);
    }
    for (const h of REQUIRED_COVENANT_HEADLINES) {
      if (!text.includes(h)) {
        errors.push(`GEM_INSTRUCTIONS.md: missing Consumer Covenant commitment "${h}"`);
      }
    }
    if (!text.includes(REQUIRED_AMAZON_DISCLOSURE)) {
      errors.push(`GEM_INSTRUCTIONS.md: missing verbatim Amazon disclosure "${REQUIRED_AMAZON_DISCLOSURE}"`);
    }
    if (!/4-Tier Minimum-Cost Ladder/i.test(text)) {
      errors.push("GEM_INSTRUCTIONS.md: missing 4-Tier Minimum-Cost Ladder");
    }
    if (!/Dual-Track Anti-Nagging/i.test(text) || !/ZERO lecture/i.test(text)) {
      errors.push("GEM_INSTRUCTIONS.md: missing Dual-Track Anti-Nagging Red Line");
    }
    if (!text.includes("https://midasloot.com/?q=") || !text.includes("max_price=")) {
      errors.push("GEM_INSTRUCTIONS.md: missing clickable https://midasloot.com/?q=...&max_price=... template");
    }
    if (!text.includes("https://midasloot.com/tools")) {
      errors.push("GEM_INSTRUCTIONS.md: missing https://midasloot.com/tools calculator bridge");
    }
    if (!text.includes("site:midasloot.com")) {
      errors.push("GEM_INSTRUCTIONS.md: missing site:midasloot.com verification guidance");
    }
    if (!/NEVER.*Custom MCP/i.test(text)) {
      errors.push("GEM_INSTRUCTIONS.md: missing explicit prohibition against complaining about missing Custom MCP");
    }
  }

  // 3. Validate GEM_KNOWLEDGE_PACK.md
  const kbPath = join(GEM_ROOT, "GEM_KNOWLEDGE_PACK.md");
  if (existsSync(kbPath)) {
    const kb = readFileSync(kbPath, "utf8");
    knowledgeLen = kb.length;
    if (knowledgeLen < KNOWLEDGE_MIN_CHARS || knowledgeLen > KNOWLEDGE_MAX_CHARS) {
      errors.push(
        `GEM_KNOWLEDGE_PACK.md length (${knowledgeLen} chars) out of budget [${KNOWLEDGE_MIN_CHARS}, ${KNOWLEDGE_MAX_CHARS}]`
      );
    }
    if (!kb.includes(REQUIRED_FTC_PHRASE)) {
      errors.push(`GEM_KNOWLEDGE_PACK.md: missing exact FTC phrase "${REQUIRED_FTC_PHRASE}"`);
    }
    for (const h of REQUIRED_COVENANT_HEADLINES) {
      if (!kb.includes(h)) {
        errors.push(`GEM_KNOWLEDGE_PACK.md: missing Consumer Covenant commitment "${h}"`);
      }
    }
    if (!kb.includes(REQUIRED_AMAZON_DISCLOSURE)) {
      errors.push(`GEM_KNOWLEDGE_PACK.md: missing verbatim Amazon disclosure`);
    }
    for (const tier of REQUIRED_CONDITION_TIERS) {
      if (!kb.includes(`\`${tier}\``)) {
        errors.push(`GEM_KNOWLEDGE_PACK.md: missing 5-tier condition ID \`${tier}\``);
      }
    }
    for (const trap of REQUIRED_TRAP_CLASSES) {
      if (!kb.includes(`\`${trap}\``)) {
        errors.push(`GEM_KNOWLEDGE_PACK.md: missing SKU trap class \`${trap}\``);
      }
    }
    const toolMatches = kb.match(/https:\/\/midasloot\.com\/tools\/[a-z0-9-]+/g) || [];
    distinctToolsCount = new Set(toolMatches).size;
    if (distinctToolsCount < 40) {
      errors.push(`GEM_KNOWLEDGE_PACK.md: expected >= 40 distinct /tools/:slug links, found ${distinctToolsCount}`);
    }
  }

  // 4. Walk every file for FTC wording, banned phrases, and zero-leak parity
  const monorepoScanPublicContent = await loadOptionalMonorepoScanner();
  const allFiles = collectFiles(GEM_ROOT);
  const emailRe = /\b[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g;

  for (const full of allFiles) {
    const rel = relative(GEM_ROOT, full).replace(/\\/g, "/");
    const repoRel = `integrations/gemini-gem/${rel}`;
    const content = readFileSync(full, "utf8");

    if (content.includes("targeting up to 90%")) {
      if (!content.includes(REQUIRED_FTC_PHRASE)) {
        errors.push(`${rel}: imprecise FTC phrasing — must contain "${REQUIRED_FTC_PHRASE}"`);
      } else {
        covenantCount++;
      }
    }

    if (monorepoScanPublicContent) {
      errors.push(...monorepoScanPublicContent(repoRel, content));
    }

    for (const banned of BANNED_PATTERNS) {
      if (banned.test(content)) {
        errors.push(`${rel}: matched banned FTC/ad pattern (${banned})`);
      }
    }

    const lines = content.split(/\r?\n/);
    for (let idx = 0; idx < lines.length; idx++) {
      const line = lines[idx];
      for (const rule of STANDALONE_LEAK_RULES) {
        if (rule.re.test(line)) {
          errors.push(`[LEAK: ${rule.label}] ${rel}:${idx + 1}`);
        }
      }
      emailRe.lastIndex = 0;
      let m;
      while ((m = emailRe.exec(line)) !== null) {
        const domain = (m[1] || "").toLowerCase();
        if (!ALLOWED_EMAIL_DOMAINS.has(domain)) {
          errors.push(`[LEAK: unauthorized email domain @${domain}] ${rel}:${idx + 1}`);
        }
      }
    }
  }

  if (covenantCount < 3) {
    errors.push(`Expected >= 3 files embedding canonical FTC Consumer Covenant wording, found ${covenantCount}`);
  }

  if (errors.length > 0) {
    console.error("\n❌ Gemini Shared Gem Recipe Verification FAILED:");
    for (const e of errors) console.error("  - " + e);
    process.exit(1);
  }

  console.log(
    `✅ MidasLoot Gemini Shared Gem Recipe VERIFIED: ${allFiles.length} files ` +
      `(GEM_INSTRUCTIONS.md=${instructionsLen}/${INSTRUCTIONS_MAX_CHARS} chars, ` +
      `GEM_KNOWLEDGE_PACK.md=${knowledgeLen}/${KNOWLEDGE_MAX_CHARS} chars, ` +
      `${distinctToolsCount} /tools/:slug calculators, ${covenantCount} canonical FTC Covenant files, ` +
      `scanPublicContent parity=${monorepoScanPublicContent ? "active" : "standalone"}, 0 leaks).`
  );
}

main();
