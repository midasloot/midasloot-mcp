#!/usr/bin/env node
/**
 * Automated Validator for MidasLoot Official Gemini CLI Extension (`gemini-extension/`).
 *
 * Verifies:
 *   1. All required extension files exist (manifest, GEMINI.md, README.md, 4 TOML commands).
 *   2. Valid `gemini-extension.json` schema (name, version "1.0.0", license "MIT",
 *      description, contextFileName "GEMINI.md", mcpServers.midasloot.httpUrl).
 *   3. Strict TOML 1.0 parsing for every TOML command file under `commands/midas/` (description + multiline prompt).
 *   4. Exact Canonical Consumer Covenant FTC wording (`targeting up to 90% through our growth phase`),
 *      all 4 commitments, Amazon Associates disclosure, 4-Tier Ladder, and Dual-Track Anti-Nagging.
 *   5. Zero banned ad/FTC patterns and zero private leaks (`scanPublicContent` parity).
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const EXT_ROOT = __dirname;
const REPO_ROOT = resolve(EXT_ROOT, "..");

const REQUIRED_MCP_URL = "https://mcp.midasloot.com/mcp";
const REQUIRED_FTC_PHRASE = "targeting up to 90% through our growth phase";
const REQUIRED_AMAZON_DISCLOSURE = "As an Amazon Associate I earn from qualifying purchases.";
const REQUIRED_COVENANT_HEADLINES = [
  "Free for users, forever.",
  "Lowest-cost need fulfillment first.",
  "Zero merchant ads. Never paid to rank or steer.",
  "Reinvesting for collective buyer power.",
];
const REQUIRED_MCP_TOOLS = [
  "do_you_really_need_it",
  "check_deal",
  "compare_products",
  "recommend_best",
];
const REQUIRED_FILES = [
  "gemini-extension.json",
  "GEMINI.md",
  "README.md",
  "commands/midas/need-check.toml",
  "commands/midas/price.toml",
  "commands/midas/tco.toml",
  "commands/midas/covenant.toml",
];
const COMMANDS_REQUIRING_ARGS = new Set([
  "commands/midas/need-check.toml",
  "commands/midas/price.toml",
  "commands/midas/tco.toml",
]);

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

/**
 * Strict TOML 1.0 parser/validator supporting single-line strings, multiline """...""" / '''...''',
 * booleans, numbers, arrays, comments, and [table] headers for Gemini CLI command files.
 */
function parseAndValidateGeminiCommandToml(relPath, content) {
  const errors = [];
  const data = new Map();
  const lines = content.split(/\r?\n/);

  let i = 0;
  let currentTable = "";

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      i++;
      continue;
    }

    if (trimmed.startsWith("[")) {
      const m = trimmed.match(/^\[([A-Za-z0-9_.-]+)\]$/);
      if (!m) {
        errors.push(`${relPath}:${i + 1} invalid TOML table header: ${trimmed}`);
      } else {
        currentTable = m[1];
      }
      i++;
      continue;
    }

    const eqIdx = rawLine.indexOf("=");
    if (eqIdx === -1) {
      errors.push(`${relPath}:${i + 1} expected 'key = value' in TOML: ${trimmed}`);
      i++;
      continue;
    }

    const key = rawLine.slice(0, eqIdx).trim();
    const rhs = rawLine.slice(eqIdx + 1).trim();

    if (!/^[A-Za-z0-9_-]+$/.test(key)) {
      errors.push(`${relPath}:${i + 1} invalid TOML key '${key}'`);
      i++;
      continue;
    }

    const fullKey = currentTable ? `${currentTable}.${key}` : key;
    if (data.has(fullKey)) {
      errors.push(`${relPath}:${i + 1} duplicate TOML key '${fullKey}'`);
    }

    // Multiline basic or literal string
    if (rhs.startsWith('"""') || rhs.startsWith("'''")) {
      const delim = rhs.slice(0, 3);
      const afterOpen = rhs.slice(3);
      const sameLineClose = afterOpen.indexOf(delim);
      if (sameLineClose !== -1) {
        const trailing = afterOpen.slice(sameLineClose + 3).trim();
        if (trailing && !trailing.startsWith("#")) {
          errors.push(`${relPath}:${i + 1} unexpected trailing tokens after ${delim}: ${trailing}`);
        }
        data.set(fullKey, afterOpen.slice(0, sameLineClose));
        i++;
        continue;
      }

      const chunks = [];
      if (afterOpen.length > 0) chunks.push(afterOpen);
      let closed = false;
      i++;
      while (i < lines.length) {
        const line = lines[i];
        const closeIdx = line.indexOf(delim);
        if (closeIdx !== -1) {
          chunks.push(line.slice(0, closeIdx));
          const trailing = line.slice(closeIdx + 3).trim();
          if (trailing && !trailing.startsWith("#")) {
            errors.push(`${relPath}:${i + 1} unexpected trailing tokens after closing ${delim}: ${trailing}`);
          }
          closed = true;
          i++;
          break;
        }
        chunks.push(line);
        i++;
      }
      if (!closed) {
        errors.push(`${relPath}: unterminated multiline string (${delim}) for key '${fullKey}'`);
      } else {
        data.set(fullKey, chunks.join("\n"));
      }
      continue;
    }

    // Single-line basic string
    if (rhs.startsWith('"')) {
      const m = rhs.match(/^"((?:[^"\\]|\\.)*)"(?:\s*#.*)?$/);
      if (!m) {
        errors.push(`${relPath}:${i + 1} invalid TOML basic string for '${fullKey}'`);
      } else {
        data.set(fullKey, m[1]);
      }
      i++;
      continue;
    }

    // Single-line literal string
    if (rhs.startsWith("'")) {
      const m = rhs.match(/^'([^']*)'(?:\s*#.*)?$/);
      if (!m) {
        errors.push(`${relPath}:${i + 1} invalid TOML literal string for '${fullKey}'`);
      } else {
        data.set(fullKey, m[1]);
      }
      i++;
      continue;
    }

    if (/^(?:true|false|-?\d+(?:\.\d+)?)(?:\s*#.*)?$/.test(rhs)) {
      data.set(fullKey, rhs.replace(/\s*#.*$/, ""));
      i++;
      continue;
    }

    errors.push(`${relPath}:${i + 1} unsupported or invalid TOML value for '${fullKey}': ${rhs}`);
    i++;
  }

  const desc = data.get("description");
  const prompt = data.get("prompt");
  if (typeof desc !== "string" || desc.trim().length < 10) {
    errors.push(`${relPath}: missing or too-short 'description' string`);
  }
  if (typeof prompt !== "string" || prompt.trim().length < 80) {
    errors.push(`${relPath}: missing or too-short 'prompt' string`);
  }
  if (COMMANDS_REQUIRING_ARGS.has(relPath) && typeof prompt === "string" && !prompt.includes("{{args}}")) {
    errors.push(`${relPath}: prompt must include '{{args}}' placeholder`);
  }

  return { errors, data };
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
  let tomlCount = 0;
  let covenantCount = 0;

  // 1. Check required files exist
  for (const rel of REQUIRED_FILES) {
    if (!existsSync(join(EXT_ROOT, rel))) {
      errors.push(`Missing required file: gemini-extension/${rel}`);
    }
  }

  // 2. Validate gemini-extension.json manifest schema
  const manifestPath = join(EXT_ROOT, "gemini-extension.json");
  if (existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
      if (typeof manifest.name !== "string" || !/^[a-z0-9][a-z0-9-]{1,48}$/.test(manifest.name)) {
        errors.push(`gemini-extension.json: 'name' must be a lowercase slug, got '${manifest.name}'`);
      }
      if (manifest.version !== "1.0.0") {
        errors.push(`gemini-extension.json: 'version' must equal "1.0.0", got '${manifest.version}'`);
      }
      if (manifest.license !== "MIT") {
        errors.push(`gemini-extension.json: 'license' must equal "MIT", got '${manifest.license}'`);
      }
      if (typeof manifest.description !== "string" || manifest.description.trim().length < 20) {
        errors.push("gemini-extension.json: 'description' must be a clear non-empty string");
      }
      if (manifest.contextFileName !== "GEMINI.md") {
        errors.push(`gemini-extension.json: 'contextFileName' must equal "GEMINI.md", got '${manifest.contextFileName}'`);
      }
      if (!existsSync(join(EXT_ROOT, String(manifest.contextFileName || "")))) {
        errors.push(`gemini-extension.json: referenced contextFileName '${manifest.contextFileName}' does not exist`);
      }
      const servers = manifest.mcpServers;
      if (!servers || typeof servers !== "object" || !servers.midasloot) {
        errors.push("gemini-extension.json: missing mcpServers.midasloot entry");
      } else {
        const srv = servers.midasloot;
        if (srv.httpUrl !== REQUIRED_MCP_URL) {
          errors.push(`gemini-extension.json: mcpServers.midasloot.httpUrl must equal "${REQUIRED_MCP_URL}"`);
        }
        if ("headers" in srv || "env" in srv || "command" in srv) {
          errors.push("gemini-extension.json: zero-auth remote Streamable HTTP server must not require auth headers/env/local command");
        }
      }
      if ("settings" in manifest && Array.isArray(manifest.settings) && manifest.settings.length > 0) {
        errors.push("gemini-extension.json: $0 zero-auth extension must not prompt for settings/API keys");
      }
    } catch (err) {
      errors.push(`gemini-extension.json: invalid JSON (${err instanceof Error ? err.message : String(err)})`);
    }
  }

  // 3. Validate GEMINI.md content requirements
  const geminiMdPath = join(EXT_ROOT, "GEMINI.md");
  if (existsSync(geminiMdPath)) {
    const md = readFileSync(geminiMdPath, "utf8");
    if (!md.includes(REQUIRED_MCP_URL)) {
      errors.push(`GEMINI.md: missing exact MCP endpoint ${REQUIRED_MCP_URL}`);
    }
    if (!md.includes(REQUIRED_FTC_PHRASE)) {
      errors.push(`GEMINI.md: missing exact FTC Consumer Covenant phrase "${REQUIRED_FTC_PHRASE}"`);
    }
    for (const headline of REQUIRED_COVENANT_HEADLINES) {
      if (!md.includes(headline)) {
        errors.push(`GEMINI.md: missing Consumer Covenant commitment "${headline}"`);
      }
    }
    if (!md.includes(REQUIRED_AMAZON_DISCLOSURE)) {
      errors.push(`GEMINI.md: missing verbatim Amazon disclosure "${REQUIRED_AMAZON_DISCLOSURE}"`);
    }
    if (!/4-Tier Minimum-Cost Ladder/i.test(md)) {
      errors.push("GEMINI.md: missing 4-Tier Minimum-Cost Ladder");
    }
    if (!/Dual-Track Anti-Nagging/i.test(md) || !/ZERO lecture/i.test(md)) {
      errors.push("GEMINI.md: missing Dual-Track Anti-Nagging Red Line (ZERO lecture on Track B)");
    }
    if (!md.includes("https://midasloot.com/tools")) {
      errors.push("GEMINI.md: missing https://midasloot.com/tools calculator bridge");
    }
    for (const tool of REQUIRED_MCP_TOOLS) {
      if (!md.includes(tool)) {
        errors.push(`GEMINI.md: missing MCP tool reference '${tool}'`);
      }
    }
  }

  // 4. Validate README.md content requirements
  const readmePath = join(EXT_ROOT, "README.md");
  if (existsSync(readmePath)) {
    const readme = readFileSync(readmePath, "utf8");
    if (!readme.includes("gemini extensions install")) {
      errors.push("README.md: missing 'gemini extensions install' command");
    }
    if (!readme.includes(REQUIRED_MCP_URL)) {
      errors.push(`README.md: missing MCP endpoint ${REQUIRED_MCP_URL}`);
    }
    if (!readme.includes(REQUIRED_FTC_PHRASE)) {
      errors.push(`README.md: missing canonical FTC Consumer Covenant phrase "${REQUIRED_FTC_PHRASE}"`);
    }
    if (!readme.includes(REQUIRED_AMAZON_DISCLOSURE)) {
      errors.push(`README.md: missing Amazon Associates disclosure`);
    }
    for (const cmd of ["/midas:need-check", "/midas:price", "/midas:tco", "/midas:covenant"]) {
      if (!readme.includes(cmd)) {
        errors.push(`README.md: missing command documentation for ${cmd}`);
      }
    }
  }

  // 5. Walk all files: validate TOML, FTC Covenant, banned patterns, and zero-leak parity
  const monorepoScanPublicContent = await loadOptionalMonorepoScanner();
  const allFiles = collectFiles(EXT_ROOT);
  const emailRe = /\b[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g;

  for (const full of allFiles) {
    const rel = relative(EXT_ROOT, full).replace(/\\/g, "/");
    const repoRel = `gemini-extension/${rel}`;
    const content = readFileSync(full, "utf8");
    const ext = extname(rel).toLowerCase();

    if (ext === ".toml") {
      tomlCount++;
      const parsed = parseAndValidateGeminiCommandToml(rel, content);
      errors.push(...parsed.errors);

      if (rel === "commands/midas/covenant.toml") {
        if (!content.includes(REQUIRED_FTC_PHRASE)) {
          errors.push(`${rel}: missing exact FTC Consumer Covenant phrase`);
        }
        for (const headline of REQUIRED_COVENANT_HEADLINES) {
          if (!content.includes(headline)) {
            errors.push(`${rel}: missing Consumer Covenant commitment "${headline}"`);
          }
        }
        if (!content.includes(REQUIRED_AMAZON_DISCLOSURE)) {
          errors.push(`${rel}: missing verbatim Amazon disclosure`);
        }
      }
      if (rel === "commands/midas/tco.toml" && !content.includes("https://midasloot.com/tools")) {
        errors.push(`${rel}: missing https://midasloot.com/tools calculator bridge`);
      }
      if (rel === "commands/midas/price.toml" && !content.includes(REQUIRED_AMAZON_DISCLOSURE)) {
        errors.push(`${rel}: missing verbatim Amazon disclosure`);
      }
    }

    if (content.includes("targeting up to 90%")) {
      if (!content.includes(REQUIRED_FTC_PHRASE)) {
        errors.push(`${rel}: imprecise FTC phrasing — must contain "${REQUIRED_FTC_PHRASE}"`);
      } else {
        covenantCount++;
      }
    }

    // Monorepo scanPublicContent parity (runs on EVERY file including this script)
    if (monorepoScanPublicContent) {
      errors.push(...monorepoScanPublicContent(repoRel, content));
    }

    // Standalone zero-leak & banned-pattern scan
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

  if (tomlCount !== 4) {
    errors.push(`Expected exactly 4 TOML custom commands under commands/midas/, found ${tomlCount}`);
  }
  if (covenantCount < 3) {
    errors.push(`Expected >= 3 files embedding canonical FTC Consumer Covenant wording, found ${covenantCount}`);
  }

  if (errors.length > 0) {
    console.error("\n❌ Gemini CLI Extension Verification FAILED:");
    for (const e of errors) console.error("  - " + e);
    process.exit(1);
  }

  console.log(
    `✅ MidasLoot Gemini CLI Extension VERIFIED: ${allFiles.length} files ` +
      `(1 manifest JSON, ${tomlCount} TOML commands, ${covenantCount} canonical FTC Covenant files, ` +
      `scanPublicContent parity=${monorepoScanPublicContent ? "active" : "standalone"}, 0 leaks).`
  );
}

main();
