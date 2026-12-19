import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const __dirname = dirname(fileURLToPath(import.meta.url));
const EXT_ROOT = join(__dirname, "..");

const ALLOWED_PUBLIC_EMAIL_DOMAINS = new Set([
  "midasloot.com",
  "users.noreply.github.com",
  "example.com",
  "example.org",
]);

const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g;

// Assemble sensitive leak probes dynamically so this test file itself stays 100% open-core clean
const LEAK_RULES: Array<{ label: string; re: RegExp }> = [
  {
    label: "Closed-source directory path",
    re: new RegExp(`(?:^|[\\s\`"'(])(?:${"gate"}${"way"}\\/src\\/|${"ops"}-${"hub"}\\/|${"content"}-${"studio"}\\/)`, "i"),
  },
  {
    label: "Private vault or local OS path",
    re: new RegExp(`${"MidasLoot"}-${"Private"}|C:\\\\Users\\\\admin|${"TK"}-${"Hub"}|192\\.168\\.3\\.`, "i"),
  },
  {
    label: "Company entity / non-public operator identifier",
    re: new RegExp(`\\b${"wei"}${"chen"}\\b|\\b${"zhang"}${"zhou"}\\b|${"tbz"}${"kw01"}|${"duobao"}${"321"}`, "i"),
  },
  {
    label: "Hardcoded affiliate tag or publisher ID",
    re: new RegExp(`${"midasloot"}-20|${"314695"}X${"1803509"}|${"3b5e172f"}-9d1d-4b93`, "i"),
  },
  {
    label: "Cloudflare or API secret literal",
    re: new RegExp(
      `\\b(?:gho|ghp|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{16,}\\b|\\b(?:${"sk"}-proj-|${"sk"}-ant-|${"sk"}_live_)[A-Za-z0-9_-]{16,}|\\bAKIA[0-9A-Z]{16}\\b|${"-----BEGIN"} (?:RSA |EC |DSA |OPENSSH |PGP )?${"PRIVATE KEY-----"}`,
    ),
  },
  {
    label: "Cartoon mascot reference (prohibited in Apple minimalist UI)",
    re: new RegExp(`\\b${"mi"}${"lo"}\\b`, "i"),
  },
];

function collectTextFiles(dir: string, acc: string[] = []): string[] {
  if (!existsSync(dir)) return acc;
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === ".git") continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      collectTextFiles(full, acc);
    } else if (/\.(?:ts|mjs|js|json|html|css|md|svg|txt)$/i.test(entry)) {
      acc.push(full);
    }
  }
  return acc;
}

describe("Open-Core Zero-Leak & Packaging Integrity Gate", () => {
  it("scans every text file in extension/ with ZERO internal/private/secret/mascot leaks", () => {
    const files = collectTextFiles(EXT_ROOT);
    expect(files.length).toBeGreaterThanOrEqual(12);

    const violations: string[] = [];
    for (const full of files) {
      const rel = relative(EXT_ROOT, full).replace(/\\/g, "/");
      const content = readFileSync(full, "utf8");
      const lines = content.split(/\r?\n/);

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        for (const rule of LEAK_RULES) {
          if (rule.re.test(line)) {
            violations.push(`[${rule.label}] ${rel}:${i + 1}`);
          }
        }

        EMAIL_RE.lastIndex = 0;
        let match: RegExpExecArray | null;
        while ((match = EMAIL_RE.exec(line)) !== null) {
          const domain = (match[1] ?? "").toLowerCase();
          if (!ALLOWED_PUBLIC_EMAIL_DOMAINS.has(domain)) {
            violations.push(`[Non-brand email domain: ${domain}] ${rel}:${i + 1}`);
          }
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it("verifies Chrome and Firefox deterministic ZIP archives exist (when built) and exclude dev/test files", () => {
    const distDir = join(EXT_ROOT, "dist");
    if (!existsSync(distDir)) {
      // Clean unbuilt source checkout (e.g. fresh clone or .public-release/extension/):
      // assert zero stray build artifacts (.zip / .map) exist anywhere in the source tree.
      const strayArtifacts: string[] = [];
      const scanAll = (dir: string): void => {
        for (const entry of readdirSync(dir)) {
          if (entry === "node_modules" || entry === ".git") continue;
          const full = join(dir, entry);
          if (statSync(full).isDirectory()) {
            scanAll(full);
          } else if (/\.(?:zip|map)$/i.test(entry)) {
            strayArtifacts.push(relative(EXT_ROOT, full));
          }
        }
      };
      scanAll(EXT_ROOT);
      expect(strayArtifacts).toEqual([]);
      return;
    }

    const pkg = JSON.parse(readFileSync(join(EXT_ROOT, "package.json"), "utf8")) as { version: string };
    const targets = [
      `midasloot-extension-chrome-v${pkg.version}.zip`,
      `midasloot-extension-firefox-v${pkg.version}.zip`,
    ];

    for (const zipName of targets) {
      const zipPath = join(distDir, zipName);
      expect(existsSync(zipPath), `Missing built archive ${zipName}`).toBe(true);
      const buf = readFileSync(zipPath);
      // PK\x03\x04 local file header magic
      expect(buf.subarray(0, 4).toString("hex")).toBe("504b0304");
      const ascii = buf.toString("latin1");
      expect(ascii).toContain("manifest.json");
      expect(ascii).toContain("popup.html");
      expect(ascii).toContain("icons/icon-128.png");
      // Must NEVER include dev/test/store docs inside submitted ZIP
      expect(ascii).not.toContain("CHROMEWEBSTORE.md");
      expect(ascii).not.toContain("STORE_LISTING.md");
      expect(ascii).not.toContain(".test.ts");
      expect(ascii).not.toContain(".map");
      expect(ascii).not.toContain("node_modules");
    }
  });
});
