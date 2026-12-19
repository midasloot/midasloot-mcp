import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const __dirname = dirname(fileURLToPath(import.meta.url));
const EXT_ROOT = join(__dirname, "..");

const FORBIDDEN_PERMISSIONS = [
  "cookies",
  "webRequest",
  "webRequestBlocking",
  "declarativeNetRequest",
  "declarativeNetRequestWithHostAccess",
  "history",
  "tabs",
  "browsingData",
  "webNavigation",
  "management",
  "proxy",
  "clipboardRead",
  "<all_urls>",
];

function readJson(relPath: string): Record<string, unknown> {
  return JSON.parse(readFileSync(join(EXT_ROOT, relPath), "utf8")) as Record<string, unknown>;
}

function readPngDimensions(absPath: string): { width: number; height: number } {
  const buf = readFileSync(absPath);
  expect(buf.toString("hex", 0, 8)).toBe("89504e470d0a1a0a");
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

describe("Manifest V3 Minimal-Permission & Store Readiness Audit", () => {
  const manifestPaths = ["manifest.json", "manifest.firefox.json"] as const;

  for (const relPath of manifestPaths) {
    describe(relPath, () => {
      const manifest = readJson(relPath);

      it("uses Manifest V3 with valid name, version, and <= 132 char description", () => {
        expect(manifest.manifest_version).toBe(3);
        expect(typeof manifest.name).toBe("string");
        expect((manifest.name as string).length).toBeLessThanOrEqual(75);
        expect(typeof manifest.description).toBe("string");
        expect((manifest.description as string).length).toBeLessThanOrEqual(132);
        expect(manifest.homepage_url).toBe("https://midasloot.com");
      });

      it("requests ONLY minimal permissions (activeTab, storage) and optional on-demand scripting", () => {
        expect(manifest.permissions).toEqual(["activeTab", "storage"]);
        expect(manifest.optional_permissions).toEqual(["scripting"]);

        const allDeclared = [
          ...((manifest.permissions as string[]) ?? []),
          ...((manifest.optional_permissions as string[]) ?? []),
          ...((manifest.host_permissions as string[]) ?? []),
        ];

        for (const forbidden of FORBIDDEN_PERMISSIONS) {
          expect(allDeclared).not.toContain(forbidden);
        }
      });

      it("declares ZERO host_permissions, ZERO <all_urls>, and ZERO background content_scripts", () => {
        expect(manifest.host_permissions).toBeUndefined();
        expect(manifest.content_scripts).toBeUndefined();
        expect(JSON.stringify(manifest)).not.toContain("<all_urls>");
        expect(JSON.stringify(manifest)).not.toContain("*://*/*");
      });

      it("enforces strict MV3 Content Security Policy without unsafe-eval or unsafe-inline", () => {
        const csp = manifest.content_security_policy as { extension_pages?: string } | undefined;
        expect(csp?.extension_pages).toContain("script-src 'self'");
        expect(csp?.extension_pages).toContain("object-src 'none'");
        expect(csp?.extension_pages).not.toContain("unsafe-eval");
        expect(csp?.extension_pages).not.toContain("unsafe-inline");
      });

      it("references real PNG icons matching exact declared pixel dimensions", () => {
        const icons = manifest.icons as Record<string, string>;
        const action = manifest.action as { default_icon: Record<string, string>; default_popup: string };
        expect(action.default_popup).toBe("popup.html");

        for (const sizeStr of ["16", "32", "48", "128"]) {
          const expectedSize = Number(sizeStr);
          expect(icons[sizeStr]).toBe(`icons/icon-${sizeStr}.png`);
          expect(action.default_icon[sizeStr]).toBe(`icons/icon-${sizeStr}.png`);

          const absIcon = join(EXT_ROOT, icons[sizeStr]);
          expect(existsSync(absIcon)).toBe(true);
          const dims = readPngDimensions(absIcon);
          expect(dims).toEqual({ width: expectedSize, height: expectedSize });
        }
      });
    });
  }

  it("includes 300x300 store icon PNG and clean SVG geometric mark for Chrome & Edge stores", () => {
    const store300 = join(EXT_ROOT, "store-assets", "icons", "icon-300.png");
    expect(existsSync(store300)).toBe(true);
    expect(readPngDimensions(store300)).toEqual({ width: 300, height: 300 });

    const svgPath = join(EXT_ROOT, "store-assets", "icons", "midasloot-mark.svg");
    expect(existsSync(svgPath)).toBe(true);
    const svg = readFileSync(svgPath, "utf8");
    expect(svg).toContain("<svg");
    expect(svg).toContain("<rect");
    expect(svg).toContain("<polygon");
    expect(svg).not.toContain("<image");
  });

  it("uses zero inline scripts or inline event handlers in extension HTML pages", () => {
    for (const htmlFile of ["src/popup.html", "src/card.html"]) {
      const html = readFileSync(join(EXT_ROOT, htmlFile), "utf8");
      // Every <script> tag must have a src attribute (no inline script body)
      const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
      expect(scripts.length).toBeGreaterThan(0);
      for (const [, attrs, body] of scripts) {
        expect(attrs).toMatch(/\bsrc=/i);
        expect(body.trim()).toBe("");
      }
      // No inline onclick/onload/onchange handlers
      expect(html).not.toMatch(/\son(?:click|load|change|input|submit|mouseover|keydown)\s*=/i);
    }
  });
});
