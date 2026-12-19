#!/usr/bin/env node
/**
 * Deterministic Open-Core Build & Packager for MidasLoot Browser Extension.
 *
 * Produces:
 *   - extension/dist/chrome/   (Chrome & Microsoft Edge MV3 unpacked bundle)
 *   - extension/dist/firefox/  (Firefox MV3 unpacked bundle)
 *   - extension/dist/midasloot-extension-chrome-v<version>.zip   (deterministic ZIP)
 *   - extension/dist/midasloot-extension-firefox-v<version>.zip  (deterministic ZIP)
 *   - extension/dist/SHA256SUMS.txt
 *
 * Strictly readable, non-obfuscated ESM output (no source maps, no test/dev files in ZIPs).
 */
import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateRawSync } from "node:zlib";
import * as esbuild from "esbuild";
import { generateAllIcons } from "./scripts/generate-icons.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const EXT_ROOT = __dirname;
const DIST_ROOT = join(EXT_ROOT, "dist");

const REQUIRED_ICON_SIZES = [16, 32, 48, 128];

// IEEE 802.3 CRC32 table for deterministic ZIP creation
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function collectFilesSorted(dir, baseDir = dir, acc = []) {
  const entries = readdirSync(dir).sort((a, b) => a.localeCompare(b, "en"));
  for (const name of entries) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      collectFilesSorted(full, baseDir, acc);
    } else {
      const relPosix = relative(baseDir, full).replace(/\\/g, "/");
      acc.push({ full, relPosix });
    }
  }
  return acc;
}

/**
 * Pure-Node deterministic ZIP archive builder (fixed DOS timestamp 1980-01-01 00:00:00,
 * sorted POSIX forward-slash paths, raw DEFLATE level 9).
 */
export function createDeterministicZip(sourceDir, outZipPath) {
  const files = collectFilesSorted(sourceDir);
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  // Fixed DOS time (00:00:00) and DOS date (1980-01-01)
  const DOS_TIME = 0x0000;
  const DOS_DATE = 0x0021;

  for (const file of files) {
    const nameBuf = Buffer.from(file.relPosix, "utf8");
    const raw = readFileSync(file.full);
    const compressed = deflateRawSync(raw, { level: 9 });
    const useDeflate = compressed.length < raw.length;
    const payload = useDeflate ? compressed : raw;
    const method = useDeflate ? 8 : 0;
    const checksum = crc32(raw);

    // Local file header (30 bytes + name)
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0); // signature
    localHeader.writeUInt16LE(20, 4);         // version needed (2.0)
    localHeader.writeUInt16LE(0x0800, 6);     // UTF-8 filename flag
    localHeader.writeUInt16LE(method, 8);     // compression method
    localHeader.writeUInt16LE(DOS_TIME, 10);
    localHeader.writeUInt16LE(DOS_DATE, 12);
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(payload.length, 18);
    localHeader.writeUInt32LE(raw.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);         // extra field length

    localParts.push(localHeader, nameBuf, payload);

    // Central directory header (46 bytes + name)
    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0); // signature
    centralHeader.writeUInt16LE(20, 4);         // version made by
    centralHeader.writeUInt16LE(20, 6);         // version needed
    centralHeader.writeUInt16LE(0x0800, 8);     // UTF-8 flag
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt16LE(DOS_TIME, 12);
    centralHeader.writeUInt16LE(DOS_DATE, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(payload.length, 20);
    centralHeader.writeUInt32LE(raw.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);         // extra length
    centralHeader.writeUInt16LE(0, 32);         // comment length
    centralHeader.writeUInt16LE(0, 34);         // disk number
    centralHeader.writeUInt16LE(0, 36);         // internal attrs
    centralHeader.writeUInt32LE(0, 38);         // external attrs
    centralHeader.writeUInt32LE(offset, 42);    // local header offset

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + payload.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);            // EOCD signature
  eocd.writeUInt16LE(0, 4);                     // disk number
  eocd.writeUInt16LE(0, 6);                     // central dir start disk
  eocd.writeUInt16LE(files.length, 8);          // entries on disk
  eocd.writeUInt16LE(files.length, 10);         // total entries
  eocd.writeUInt32LE(centralDir.length, 12);    // central dir size
  eocd.writeUInt32LE(offset, 16);               // central dir offset
  eocd.writeUInt16LE(0, 20);                    // comment length

  const archive = Buffer.concat([...localParts, centralDir, eocd]);
  writeFileSync(outZipPath, archive);
  return { bytes: archive.length, sha256: createHash("sha256").update(archive).digest("hex"), fileCount: files.length };
}

function verifyIconDimensions(iconPath, expectedSize) {
  const buf = readFileSync(iconPath);
  if (buf.length < 24 || buf.toString("hex", 0, 8) !== "89504e470d0a1a0a") {
    throw new Error(`Invalid PNG signature: ${iconPath}`);
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width !== expectedSize || height !== expectedSize) {
    throw new Error(`Icon dimension mismatch in ${iconPath}: expected ${expectedSize}x${expectedSize}, got ${width}x${height}`);
  }
}

async function bundleTarget(targetName, manifestFileName) {
  const outDir = join(DIST_ROOT, targetName);
  mkdirSync(join(outDir, "icons"), { recursive: true });

  await esbuild.build({
    entryPoints: {
      background: join(EXT_ROOT, "src", "background.ts"),
      popup: join(EXT_ROOT, "src", "popup.ts"),
      card: join(EXT_ROOT, "src", "card.ts"),
    },
    outdir: outDir,
    bundle: true,
    format: "esm",
    target: targetName === "firefox" ? "firefox121" : "chrome116",
    platform: "browser",
    minify: false,
    sourcemap: false,
    legalComments: "none",
    charset: "utf8",
  });

  // Static UI files
  for (const staticFile of ["popup.html", "popup.css", "card.html"]) {
    cpSync(join(EXT_ROOT, "src", staticFile), join(outDir, staticFile));
  }

  // Real PNG icons
  for (const size of REQUIRED_ICON_SIZES) {
    const srcIcon = join(EXT_ROOT, "icons", `icon-${size}.png`);
    verifyIconDimensions(srcIcon, size);
    cpSync(srcIcon, join(outDir, "icons", `icon-${size}.png`));
  }

  // Target manifest
  cpSync(join(EXT_ROOT, manifestFileName), join(outDir, "manifest.json"));
  return outDir;
}

export async function buildExtension() {
  // Ensure icons exist before bundling
  const missingIcon = REQUIRED_ICON_SIZES.some((s) => !existsSync(join(EXT_ROOT, "icons", `icon-${s}.png`)));
  if (missingIcon) {
    generateAllIcons();
  }

  const chromeManifest = JSON.parse(readFileSync(join(EXT_ROOT, "manifest.json"), "utf8"));
  const firefoxManifest = JSON.parse(readFileSync(join(EXT_ROOT, "manifest.firefox.json"), "utf8"));
  if (chromeManifest.version !== firefoxManifest.version) {
    throw new Error(`Manifest version mismatch: chrome=${chromeManifest.version} vs firefox=${firefoxManifest.version}`);
  }
  const version = chromeManifest.version;

  rmSync(DIST_ROOT, { recursive: true, force: true });
  mkdirSync(DIST_ROOT, { recursive: true });

  const chromeDir = await bundleTarget("chrome", "manifest.json");
  const firefoxDir = await bundleTarget("firefox", "manifest.firefox.json");

  const chromeZipName = `midasloot-extension-chrome-v${version}.zip`;
  const firefoxZipName = `midasloot-extension-firefox-v${version}.zip`;

  const chromeZip = createDeterministicZip(chromeDir, join(DIST_ROOT, chromeZipName));
  const firefoxZip = createDeterministicZip(firefoxDir, join(DIST_ROOT, firefoxZipName));

  const sums = [
    `${chromeZip.sha256}  ${chromeZipName}`,
    `${firefoxZip.sha256}  ${firefoxZipName}`,
    "",
  ].join("\n");
  writeFileSync(join(DIST_ROOT, "SHA256SUMS.txt"), sums, "utf8");

  return { version, chromeDir, firefoxDir, chromeZipName, firefoxZipName, chromeZip, firefoxZip };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const res = await buildExtension();
  console.log(`Built MidasLoot Extension v${res.version}:`);
  console.log(`  Chrome/Edge : dist/chrome/ -> dist/${res.chromeZipName} (${res.chromeZip.bytes} bytes, ${res.chromeZip.fileCount} files, sha256=${res.chromeZip.sha256.slice(0, 16)}...)`);
  console.log(`  Firefox     : dist/firefox/ -> dist/${res.firefoxZipName} (${res.firefoxZip.bytes} bytes, ${res.firefoxZip.fileCount} files, sha256=${res.firefoxZip.sha256.slice(0, 16)}...)`);
}
