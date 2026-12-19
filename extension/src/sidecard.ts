/**
 * Optional User-Triggered Read-Only Shadow DOM Side Card.
 *
 * ZERO-EVIL GUARANTEES:
 * - NEVER auto-injected while browsing; runs ONLY when the user explicitly clicks
 *   "Pin Side Card on Page" in the popup.
 * - Mounted inside an isolated Shadow DOM container with zero merchant-page style leakage.
 * - Strictly read-only with respect to the host page: NEVER modifies merchant links,
 *   NEVER reads or writes document.cookie, NEVER injects affiliate tags.
 * - All user-initiated links open https://midasloot.com in a new tab with rel="noopener noreferrer".
 */

import type { SavingsButlerLadder } from "./ladder.js";
import type { ConsumerCovenantCommitment } from "./covenant.js";

export interface SideCardPayload {
  readonly retailerName: string;
  readonly query: string;
  readonly priceUsd: number | null;
  readonly ladder: SavingsButlerLadder;
  readonly covenantHeadline: string;
  readonly covenantCommitments: readonly ConsumerCovenantCommitment[];
}

export const SIDECARD_HOST_ID = "midasloot-butler-sidecard-host";

/**
 * Self-contained DOM renderer injected via chrome.scripting.executeScript({ func, args }).
 * Must not reference outer module closures so Chrome/Firefox serialize it cleanly.
 */
export function mountReadOnlySideCard(payload: SideCardPayload): boolean {
  const HOST_ID = "midasloot-butler-sidecard-host";
  const existing = document.getElementById(HOST_ID);
  if (existing) {
    existing.remove();
  }

  const host = document.createElement("aside");
  host.id = HOST_ID;
  host.setAttribute("aria-label", "MidasLoot AI Money-Saving Butler");
  host.style.cssText =
    "position:fixed;top:16px;right:16px;z-index:2147483647;width:348px;max-height:calc(100vh - 32px);font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',system-ui,sans-serif;";

  const shadow = host.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = `
    :host { all: initial; color-scheme: dark; }
    * { box-sizing: border-box; }
    .card {
      background: #05070b;
      color: #f5f5f7;
      border: 1px solid rgba(245, 245, 247, 0.14);
      border-radius: 16px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
      overflow-y: auto;
      max-height: calc(100vh - 32px);
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif;
      font-size: 12.5px;
      line-height: 1.48;
    }
    .top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 14px;
      border-bottom: 1px solid rgba(245, 245, 247, 0.1);
      background: #0c1018;
    }
    .brand { font-weight: 600; font-size: 13px; color: #f5f5f7; }
    .sub { font-size: 10.5px; color: #6ee7b7; margin-left: 6px; }
    .close {
      appearance: none;
      background: rgba(245, 245, 247, 0.08);
      border: 1px solid rgba(245, 245, 247, 0.14);
      color: #f5f5f7;
      border-radius: 8px;
      width: 26px;
      height: 26px;
      cursor: pointer;
      font-size: 14px;
      line-height: 1;
    }
    .body { padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; }
    .item { font-weight: 600; color: #f5f5f7; margin: 0; }
    .meta { font-size: 11px; color: #a1a8b8; margin: 2px 0 0; }
    .box {
      background: #0c1018;
      border: 1px solid rgba(245, 245, 247, 0.09);
      border-radius: 12px;
      padding: 10px 11px;
    }
    .box-accent { border-color: rgba(230, 196, 122, 0.35); }
    .tag {
      display: inline-block;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.05em;
      color: #e6c47a;
      margin-bottom: 4px;
    }
    .heading { margin: 0 0 4px; font-size: 12.5px; font-weight: 600; color: #f5f5f7; }
    .muted { margin: 0 0 6px; font-size: 11.5px; color: #a1a8b8; }
    .gold { margin: 0 0 6px; font-size: 12px; font-weight: 600; color: #e6c47a; }
    ul { margin: 4px 0 0; padding-left: 16px; color: #a1a8b8; font-size: 11.5px; }
    li { margin-bottom: 3px; }
    .btn {
      display: block;
      width: 100%;
      text-align: center;
      text-decoration: none;
      border-radius: 10px;
      padding: 8px 11px;
      font-size: 12px;
      font-weight: 600;
      margin-top: 6px;
    }
    .btn-primary { background: #f5f5f7; color: #05070b; }
    .btn-secondary {
      background: #121824;
      color: #f5f5f7;
      border: 1px solid rgba(245, 245, 247, 0.18);
    }
    .foot {
      padding: 9px 14px 11px;
      border-top: 1px solid rgba(245, 245, 247, 0.09);
      font-size: 10.5px;
      color: #7b8498;
    }
  `;

  const card = document.createElement("div");
  card.className = "card";

  // Header
  const top = document.createElement("div");
  top.className = "top";
  const titleWrap = document.createElement("div");
  const brandSpan = document.createElement("span");
  brandSpan.className = "brand";
  brandSpan.textContent = "MidasLoot Butler";
  const subSpan = document.createElement("span");
  subSpan.className = "sub";
  subSpan.textContent = "0 Ads · 0 Cookie Hijack";
  titleWrap.append(brandSpan, subSpan);

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "close";
  closeBtn.setAttribute("aria-label", "Close MidasLoot side card");
  closeBtn.textContent = "×";
  closeBtn.addEventListener("click", () => host.remove());
  top.append(titleWrap, closeBtn);

  const body = document.createElement("div");
  body.className = "body";

  // Context
  const ctx = document.createElement("div");
  const itemP = document.createElement("p");
  itemP.className = "item";
  itemP.textContent = payload.query || "Current Shopping Page";
  const metaP = document.createElement("p");
  metaP.className = "meta";
  metaP.textContent =
    payload.priceUsd !== null
      ? `${payload.retailerName} · Listed $${payload.priceUsd.toLocaleString("en-US")}`
      : `${payload.retailerName} · Read-only on-demand summary`;
  ctx.append(itemP, metaP);
  body.append(ctx);

  // Tier 1
  const t1 = document.createElement("div");
  t1.className = "box";
  const t1Tag = document.createElement("span");
  t1Tag.className = "tag";
  t1Tag.textContent = "TIER 1 · WALK AWAY / FIX-FIRST";
  const t1H = document.createElement("p");
  t1H.className = "heading";
  t1H.textContent = payload.ladder.tier1.promptQuestion;
  const t1Ul = document.createElement("ul");
  for (const tip of payload.ladder.tier1.checklist) {
    const li = document.createElement("li");
    li.textContent = tip;
    t1Ul.append(li);
  }
  t1.append(t1Tag, t1H, t1Ul);
  body.append(t1);

  // Tier 2
  const t2 = document.createElement("div");
  t2.className = "box";
  const t2Tag = document.createElement("span");
  t2Tag.className = "tag";
  t2Tag.textContent = "TIER 2 · CERTIFIED REFURB / OPEN-BOX";
  const t2Est = document.createElement("p");
  t2Est.className = "gold";
  t2Est.textContent = payload.ladder.tier2.savingsRangeLabel;
  const t2Ul = document.createElement("ul");
  for (const check of payload.ladder.tier2.warrantyChecklist) {
    const li = document.createElement("li");
    li.textContent = check;
    t2Ul.append(li);
  }
  t2.append(t2Tag, t2Est, t2Ul);
  body.append(t2);

  // Tier 3 (strictly midasloot.com)
  const t3 = document.createElement("div");
  t3.className = "box box-accent";
  const t3Tag = document.createElement("span");
  t3Tag.className = "tag";
  t3Tag.textContent = "TIER 3 · LIVE NON-GOOGLE SUPERSET";
  const t3M = document.createElement("p");
  t3M.className = "muted";
  t3M.textContent = payload.ladder.tier3.headline;
  const t3Link = document.createElement("a");
  t3Link.className = "btn btn-primary";
  t3Link.href = payload.ladder.tier3.searchUrl;
  t3Link.target = "_blank";
  t3Link.rel = "noopener noreferrer";
  t3Link.textContent = "Verify Real Prices on MidasLoot";
  t3.append(t3Tag, t3M, t3Link);
  body.append(t3);

  // Tier 4
  const t4 = document.createElement("div");
  t4.className = "box";
  const t4Tag = document.createElement("span");
  t4Tag.className = "tag";
  t4Tag.textContent = "TIER 4 · PERSONAL AGENT BRIDGE";
  const t4Link = document.createElement("a");
  t4Link.className = "btn btn-secondary";
  t4Link.href = payload.ladder.tier4.installUrl;
  t4Link.target = "_blank";
  t4Link.rel = "noopener noreferrer";
  t4Link.textContent = "Install in Claude / ChatGPT / Cursor / MCP";
  t4.append(t4Tag, t4Link);
  body.append(t4);

  // Footer Covenant
  const foot = document.createElement("div");
  foot.className = "foot";
  const cov = payload.covenantCommitments[3]?.detail ?? payload.covenantHeadline;
  foot.textContent = `${payload.covenantHeadline} ${cov}`;

  card.append(top, body, foot);
  shadow.append(style, card);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      host.remove();
      document.removeEventListener("keydown", onKeyDown);
    }
  };
  document.addEventListener("keydown", onKeyDown);

  document.documentElement.append(host);
  return true;
}
