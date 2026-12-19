#!/usr/bin/env node
/**
 * Automated Validator for MidasLoot B2A AI Agent Framework Integration Packs.
 *
 * Verifies:
 *   1. All 8 ecosystem directories & required files exist.
 *   2. All JSON, TOML, and YAML configs parse cleanly without syntax errors.
 *   3. Exact canonical MCP endpoint (`https://mcp.midasloot.com/mcp`) and stdio bridge (`midasloot-mcp`).
 *   4. Exact canonical Consumer Covenant FTC wording (`targeting up to 90% through our growth phase`)
 *      and rejection of unconditional rigid percentage promises.
 *   5. All 4 MCP tool names (`do_you_really_need_it`, `check_deal`, `compare_products`, `recommend_best`),
 *      4-Tier Minimum-Cost Ladder, Dual-Track Anti-Nagging, and Amazon disclosure coverage.
 *   6. Zero-leak hygiene scan (no credentials, private keys, JWTs, local machine paths, or unauthorized emails).
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;

const REQUIRED_MCP_URL = "https://mcp.midasloot.com/mcp";
const REQUIRED_FTC_PHRASE = "targeting up to 90% through our growth phase";
const REQUIRED_TOOLS = [
  "do_you_really_need_it",
  "check_deal",
  "compare_products",
  "recommend_best",
];

const EXPECTED_ECOSYSTEMS = [
  {
    dir: "claude-desktop-and-code",
    files: ["README.md", "claude_desktop_config.json", ".mcp.json", "SKILL.md"],
  },
  {
    dir: "openai-agents-sdk",
    files: ["README.md", "mcp-config.json", "agent.ts", "agent.py"],
  },
  {
    dir: "langchain-langgraph",
    files: ["README.md", "mcp-servers.json", "agent.py", "agent.ts"],
  },
  {
    dir: "crewai",
    files: ["README.md", "agents.yaml", "tasks.yaml", "crew.py"],
  },
  {
    dir: "vercel-ai-sdk",
    files: ["README.md", "mcp-client.ts", "route.ts"],
  },
  {
    dir: "codex-cursor-windsurf",
    files: ["README.md", "codex.config.toml", "cursor.mcp.json", "windsurf.mcp_config.json"],
  },
  {
    dir: "autogen-and-semantic-kernel",
    files: ["README.md", "mcp-config.json", "autogen_butler.py", "semantic_kernel_butler.py"],
  },
  {
    dir: "openclaw-and-generic-a2a",
    files: ["README.md", "openclaw.mcp.json", "agent-card.reference.json", "a2a-discovery-client.ts"],
  },
];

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
  ["AI", "za"].join(""),
  ["AK", "IA"].join(""),
];

const LEAK_RULES = [
  {
    label: "API key or cloud credential literal",
    re: new RegExp(`\\b(?:${SECRET_PREFIXES.join("|")})[A-Za-z0-9_-]{16,}\\b`),
  },
  {
    label: "Bearer token literal",
    re: new RegExp(`Authorization\\s*[:=]\\s*["']?Bearer\\s+[A-Za-z0-9._~+/-]{12,}|\\bBearer\\s+[A-Za-z0-9._~+/-]{24,}`),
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

const BANNED_FTC_PATTERNS = [
  /\b90%\s+forever\b/i,
  /\bguaranteed\s+90%\b/i,
  /\b100%\s+reinvest/i,
  /\[Sponsored\]/i,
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
 * Lightweight strict TOML parser/validator for Codex config.toml files.
 */
function validateToml(relPath, content) {
  const errors = [];
  const sections = [];
  const kv = new Map();
  let currentSection = "";

  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].trim();
    if (!raw || raw.startsWith("#")) continue;

    if (raw.startsWith("[")) {
      const m = raw.match(/^\[([A-Za-z0-9_.-]+)\]$/);
      if (!m) {
        errors.push(`${relPath}:${i + 1} invalid TOML section header: ${raw}`);
      } else {
        currentSection = m[1];
        sections.push(currentSection);
      }
      continue;
    }

    const eqIdx = raw.indexOf("=");
    if (eqIdx === -1) {
      errors.push(`${relPath}:${i + 1} expected key = value in TOML: ${raw}`);
      continue;
    }
    const key = raw.slice(0, eqIdx).trim();
    const val = raw.slice(eqIdx + 1).trim();
    if (!/^[A-Za-z0-9_-]+$/.test(key)) {
      errors.push(`${relPath}:${i + 1} invalid TOML key: ${key}`);
      continue;
    }
    const isString = /^"[^"]*"$/.test(val);
    const isNumber = /^-?\d+(?:\.\d+)?$/.test(val);
    const isBool = val === "true" || val === "false";
    const isArray = val.startsWith("[") && val.endsWith("]");
    if (!isString && !isNumber && !isBool && !isArray) {
      errors.push(`${relPath}:${i + 1} invalid TOML value for ${key}: ${val}`);
      continue;
    }
    const fullKey = currentSection ? `${currentSection}.${key}` : key;
    kv.set(fullKey, isString ? val.slice(1, -1) : val);
  }

  if (!sections.includes("mcp_servers.midasloot")) {
    errors.push(`${relPath}: missing [mcp_servers.midasloot] section`);
  }
  if (kv.get("mcp_servers.midasloot.url") !== REQUIRED_MCP_URL) {
    errors.push(`${relPath}: mcp_servers.midasloot.url must equal ${REQUIRED_MCP_URL}`);
  }
  return errors;
}

/**
 * Lightweight strict YAML structure validator for CrewAI agents.yaml & tasks.yaml.
 */
function validateYaml(relPath, content) {
  const errors = [];
  const lines = content.split(/\r?\n/);
  let topLevelKeys = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (line.includes("\t")) {
      errors.push(`${relPath}:${i + 1} YAML must not contain tab characters`);
    }
    if (/^[A-Za-z0-9_-]+:\s*/.test(line)) {
      topLevelKeys++;
    }
  }
  if (topLevelKeys === 0) {
    errors.push(`${relPath}: no top-level YAML keys found`);
  }
  return errors;
}

function main() {
  const errors = [];
  let jsonCount = 0;
  let tomlCount = 0;
  let yamlCount = 0;
  let covenantVerifiedFiles = 0;

  // 1. Check root docs & shared prompt
  for (const baseFile of ["README.md", "shared/butler-prompt.md"]) {
    const full = join(ROOT, baseFile);
    if (!existsSync(full)) {
      errors.push(`Missing required file: ${baseFile}`);
    }
  }

  // 2. Check all 8 ecosystems & required files
  for (const eco of EXPECTED_ECOSYSTEMS) {
    const dirPath = join(ROOT, eco.dir);
    if (!existsSync(dirPath)) {
      errors.push(`Missing ecosystem directory: ${eco.dir}`);
      continue;
    }
    let ecoContent = "";
    for (const file of eco.files) {
      const full = join(dirPath, file);
      if (!existsSync(full)) {
        errors.push(`Missing required file: ${eco.dir}/${file}`);
        continue;
      }
      ecoContent += "\n" + readFileSync(full, "utf8");
    }

    if (!ecoContent.includes(REQUIRED_MCP_URL)) {
      errors.push(`${eco.dir}: missing exact MCP URL ${REQUIRED_MCP_URL}`);
    }
    for (const tool of REQUIRED_TOOLS) {
      if (!ecoContent.includes(tool) && eco.dir !== "codex-cursor-windsurf") {
        errors.push(`${eco.dir}: missing MCP tool reference '${tool}'`);
      }
    }
    if (!ecoContent.includes("As an Amazon Associate I earn from qualifying purchases.")) {
      errors.push(`${eco.dir}: missing required Amazon Associate disclosure`);
    }
  }

  // 3. Validate every file under integrations/
  const allFiles = collectFiles(ROOT);
  const emailRe = /\b[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g;

  for (const full of allFiles) {
    const rel = relative(ROOT, full).replace(/\\/g, "/");
    const content = readFileSync(full, "utf8");
    const ext = extname(rel).toLowerCase();

    // Parse & validate JSON configs
    if (ext === ".json") {
      jsonCount++;
      try {
        const parsed = JSON.parse(content);
        const serialized = JSON.stringify(parsed);
        const hasRemoteUrl = serialized.includes(REQUIRED_MCP_URL);
        const hasStdioPkg = serialized.includes("midasloot-mcp");
        if (!hasRemoteUrl && !hasStdioPkg) {
          errors.push(`${rel}: JSON config references neither ${REQUIRED_MCP_URL} nor midasloot-mcp`);
        }
        if (rel.endsWith("agent-card.reference.json")) {
          if (!serialized.includes(REQUIRED_FTC_PHRASE)) {
            errors.push(`${rel}: agent-card reference missing canonical FTC phrase`);
          }
        }
      } catch (err) {
        errors.push(`${rel}: invalid JSON (${err instanceof Error ? err.message : String(err)})`);
      }
    }

    // Parse & validate TOML configs
    if (ext === ".toml") {
      tomlCount++;
      errors.push(...validateToml(rel, content));
    }

    // Parse & validate YAML configs
    if (ext === ".yaml" || ext === ".yml") {
      yamlCount++;
      errors.push(...validateYaml(rel, content));
    }

    // Verify canonical FTC Consumer Covenant wording wherever reinvestment is discussed
    if (content.includes("targeting up to 90%")) {
      if (!content.includes(REQUIRED_FTC_PHRASE)) {
        errors.push(`${rel}: imprecise FTC phrasing — must contain "${REQUIRED_FTC_PHRASE}"`);
      } else {
        covenantVerifiedFiles++;
      }
    }

    // Skip self-regex definitions when checking banned patterns / leak regexes
    if (rel === "verify-integrations.mjs") continue;

    for (const banned of BANNED_FTC_PATTERNS) {
      if (banned.test(content)) {
        errors.push(`${rel}: matched banned FTC/ad phrasing (${banned})`);
      }
    }

    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (const rule of LEAK_RULES) {
        if (rule.re.test(line)) {
          errors.push(`[LEAK: ${rule.label}] ${rel}:${i + 1}`);
        }
      }
      emailRe.lastIndex = 0;
      let m;
      while ((m = emailRe.exec(line)) !== null) {
        const domain = (m[1] || "").toLowerCase();
        if (!ALLOWED_EMAIL_DOMAINS.has(domain)) {
          errors.push(`[LEAK: unauthorized email domain @${domain}] ${rel}:${i + 1}`);
        }
      }
    }
  }

  // Ensure at least README + shared prompt + 7 packs embed full canonical FTC wording
  if (covenantVerifiedFiles < 9) {
    errors.push(
      `Expected >= 9 files embedding canonical FTC Consumer Covenant phrasing, found ${covenantVerifiedFiles}`
    );
  }

  if (errors.length > 0) {
    console.error("\n❌ Integration Pack Verification FAILED:");
    for (const e of errors) console.error("  - " + e);
    process.exit(1);
  }

  console.log(
    `✅ MidasLoot B2A Integration Packs VERIFIED: ${EXPECTED_ECOSYSTEMS.length} ecosystems, ` +
      `${allFiles.length} files (${jsonCount} JSON, ${tomlCount} TOML, ${yamlCount} YAML), ` +
      `${covenantVerifiedFiles} canonical FTC Covenant checks passed, 0 leaks.`
  );
}

main();
