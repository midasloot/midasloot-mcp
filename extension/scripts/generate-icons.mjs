#!/usr/bin/env node
/**
 * Deterministic Apple-minimalist geometric icon generator for MidasLoot Extension.
 *
 * Zero external native dependencies: encodes valid RGBA PNG files using Node's
 * built-in zlib + 4x4 supersampled anti-aliasing, plus the matching SVG source.
 *
 * Visual language: Deep Space Black (#05070B) squircle with subtle titanium bezel
 * and crisp geometric Ceramic White (#F5F5F7) + Champagne Gold (#E6C47A) M-prism mark.
 * Strictly zero cartoon / mascot graphics.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

const __dirname = dirname(fileURLToPath(import.meta.url));
const EXT_ROOT = join(__dirname, "..");

const SIZES_MANIFEST = [16, 32, 48, 128];
const SIZES_STORE = [16, 32, 48, 128, 300];

export const MIDASLOOT_MARK_SVG = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512" fill="none">
  <defs>
    <linearGradient id="bg" x1="64" y1="32" x2="448" y2="480" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#131824"/>
      <stop offset="55%" stop-color="#090C12"/>
      <stop offset="100%" stop-color="#05070B"/>
    </linearGradient>
    <linearGradient id="rim" x1="64" y1="32" x2="448" y2="480" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#4A5468" stop-opacity="0.72"/>
      <stop offset="50%" stop-color="#222836" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#151A24" stop-opacity="0.8"/>
    </linearGradient>
    <linearGradient id="mono" x1="128" y1="128" x2="384" y2="384" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#D7DCE6"/>
    </linearGradient>
    <linearGradient id="prism" x1="256" y1="224" x2="256" y2="328" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#F2D794"/>
      <stop offset="100%" stop-color="#C9A24E"/>
    </linearGradient>
  </defs>
  <rect x="20" y="20" width="472" height="472" rx="112" fill="url(#bg)" stroke="url(#rim)" stroke-width="10"/>
  <path d="M132 366V154C132 146 142 142 148 148L256 256L364 148C370 142 380 146 380 154V366"
        stroke="url(#mono)" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/>
  <polygon points="256,286 286,326 256,366 226,326" fill="url(#prism)"/>
</svg>
`;

// Precompute standard IEEE 802.3 CRC32 table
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

function pngChunk(type, data) {
  const typeBytes = Buffer.from(type, "ascii");
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBytes, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([len, typeBytes, data, crc]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter type 0 (None)
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  const compressed = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", compressed),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function sdRoundedBox(px, py, bx, by, r) {
  const qx = Math.abs(px) - bx + r;
  const qy = Math.abs(py) - by + r;
  const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const inside = Math.min(Math.max(qx, qy), 0);
  return outside + inside - r;
}

function sdSegment(px, py, ax, ay, bx, by) {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const denom = bax * bax + bay * bay;
  const h = denom === 0 ? 0 : Math.max(0, Math.min(1, (pax * bax + pay * bay) / denom));
  return Math.hypot(pax - bax * h, pay - bay * h);
}

function sdDiamond(px, py, cx, cy, rx, ry) {
  const dx = Math.abs(px - cx) / rx;
  const dy = Math.abs(py - cy) / ry;
  return (dx + dy - 1) * Math.min(rx, ry) * 0.7071;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function sampleIconPixel(u, v) {
  // Normalized coordinates in [-1, 1]
  const x = u * 2 - 1;
  const y = v * 2 - 1;

  // Outer squircle box
  const boxDist = sdRoundedBox(x, y, 0.92, 0.92, 0.44);
  if (boxDist > 0.02) {
    return [0, 0, 0, 0];
  }

  const outerAlpha = clamp01(0.5 - boxDist / 0.02);

  // Deep Space Black vertical subtle glass gradient
  const gradT = clamp01((u * 0.35 + v * 0.65));
  let r = lerp(20, 5, gradT);
  let g = lerp(25, 7, gradT);
  let b = lerp(37, 11, gradT);

  // Subtle top ceramic glass sheen
  const sheen = Math.exp(-Math.pow((v - 0.14) / 0.22, 2)) * 0.07;
  r = lerp(r, 245, sheen);
  g = lerp(g, 245, sheen);
  b = lerp(b, 247, sheen);

  // Crisp titanium hairline bezel
  const rimDist = Math.abs(boxDist + 0.032);
  const rimMask = clamp01(1 - rimDist / 0.024);
  const rimBright = lerp(82, 28, gradT);
  r = lerp(r, rimBright, rimMask * 0.65);
  g = lerp(g, rimBright + 6, rimMask * 0.65);
  b = lerp(b, rimBright + 18, rimMask * 0.65);

  // Geometric "M" monogram (4 connected capsule strokes)
  const strokeRadius = 0.088;
  const d1 = sdSegment(x, y, -0.48, 0.43, -0.48, -0.40);
  const d2 = sdSegment(x, y, -0.48, -0.40, 0.0, 0.04);
  const d3 = sdSegment(x, y, 0.0, 0.04, 0.48, -0.40);
  const d4 = sdSegment(x, y, 0.48, -0.40, 0.48, 0.43);
  const mDist = Math.min(d1, d2, d3, d4) - strokeRadius;
  const mMask = clamp01(0.5 - mDist / 0.028);

  if (mMask > 0) {
    const monoT = clamp01((u + v) * 0.5);
    const mr = lerp(255, 224, monoT);
    const mg = lerp(255, 228, monoT);
    const mb = lerp(255, 236, monoT);
    r = lerp(r, mr, mMask);
    g = lerp(g, mg, mMask);
    b = lerp(b, mb, mMask);
  }

  // Champagne-Gold geometric diamond prism beneath M vertex
  const diamondDist = sdDiamond(x, y, 0.0, 0.34, 0.135, 0.165);
  const diamondMask = clamp01(0.5 - diamondDist / 0.024);
  if (diamondMask > 0) {
    const pt = clamp01((y - 0.18) / 0.32);
    const pr = lerp(244, 201, pt);
    const pg = lerp(218, 162, pt);
    const pb = lerp(152, 78, pt);
    r = lerp(r, pr, diamondMask);
    g = lerp(g, pg, diamondMask);
    b = lerp(b, pb, diamondMask);
  }

  return [r, g, b, outerAlpha * 255];
}

export function renderIconPng(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const samples = 4;
  const invSamples = 1 / (samples * samples);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let rAcc = 0;
      let gAcc = 0;
      let bAcc = 0;
      let aAcc = 0;

      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const u = (x + (sx + 0.5) / samples) / size;
          const v = (y + (sy + 0.5) / samples) / size;
          const [sr, sg, sb, sa] = sampleIconPixel(u, v);
          rAcc += sr * (sa / 255);
          gAcc += sg * (sa / 255);
          bAcc += sb * (sa / 255);
          aAcc += sa;
        }
      }

      const avgA = aAcc * invSamples;
      const alphaNorm = avgA / 255;
      const idx = (y * size + x) * 4;
      if (alphaNorm > 0.001) {
        rgba[idx] = Math.round(Math.min(255, (rAcc * invSamples) / alphaNorm));
        rgba[idx + 1] = Math.round(Math.min(255, (gAcc * invSamples) / alphaNorm));
        rgba[idx + 2] = Math.round(Math.min(255, (bAcc * invSamples) / alphaNorm));
        rgba[idx + 3] = Math.round(Math.min(255, avgA));
      } else {
        rgba[idx] = 0;
        rgba[idx + 1] = 0;
        rgba[idx + 2] = 0;
        rgba[idx + 3] = 0;
      }
    }
  }

  return encodePng(size, size, rgba);
}

export function generateAllIcons() {
  const extIconsDir = join(EXT_ROOT, "icons");
  const storeIconsDir = join(EXT_ROOT, "store-assets", "icons");
  mkdirSync(extIconsDir, { recursive: true });
  mkdirSync(storeIconsDir, { recursive: true });

  writeFileSync(join(storeIconsDir, "midasloot-mark.svg"), MIDASLOOT_MARK_SVG, "utf8");

  for (const size of SIZES_STORE) {
    const png = renderIconPng(size);
    writeFileSync(join(storeIconsDir, `icon-${size}.png`), png);
    if (SIZES_MANIFEST.includes(size)) {
      writeFileSync(join(extIconsDir, `icon-${size}.png`), png);
    }
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  generateAllIcons();
  console.log("Generated Apple-minimalist geometric icons (16, 32, 48, 128, 300 PNG + SVG).");
}
