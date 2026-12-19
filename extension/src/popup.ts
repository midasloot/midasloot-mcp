/**
 * Popup Controller for MidasLoot — AI Money-Saving Butler (Anti-Honey Edition).
 *
 * ZERO-EVIL RUNTIME INVARIANTS:
 * - Zero network requests on popup open.
 * - Uses activeTab (granted on toolbar click) to read tab.url & tab.title immediately.
 * - Requests optional "scripting" permission ONLY when user clicks "Scan Page Price"
 *   or "Pin Side Card on Page" (called synchronously inside the click handler before any await).
 * - Never writes cookies, never alters merchant links, never persists browsing or Amazon prices.
 * - All outbound tabs open strictly https://midasloot.com via assertCompliantOutboundUrl().
 */

import {
  ANTI_COOKIE_HIJACK_GUARANTEES,
  assertCompliantOutboundUrl,
  buildMidasLootDisclosureUrl,
} from "./compliance.js";
import {
  CANONICAL_COVENANT_COMMITMENTS,
  CANONICAL_COVENANT_HEADLINE,
} from "./covenant.js";
import {
  classifyProductCategory,
  collectPageSnapshotInBrowser,
  parseProductFromSnapshot,
  parseProductFromUrlAndTitle,
  parseUsdPrice,
  type DetectedProduct,
  type PageSnapshot,
} from "./detector.js";
import { buildSavingsButlerLadder } from "./ladder.js";
import { mountReadOnlySideCard, type SideCardPayload } from "./sidecard.js";
import { loadPreferences, savePreferences, type ButlerPreferences } from "./storage.js";

interface ActiveTabInfo {
  id?: number;
  url?: string;
  title?: string;
}

interface ExtensionApi {
  tabs?: {
    query(queryInfo: { active: boolean; currentWindow: boolean }): Promise<ActiveTabInfo[]>;
    create(createProperties: { url: string }): Promise<unknown>;
  };
  permissions?: {
    contains(permissions: { permissions: string[] }): Promise<boolean>;
    request(permissions: { permissions: string[] }): Promise<boolean>;
  };
  scripting?: {
    executeScript<TArgs extends unknown[], TResult>(injection: {
      target: { tabId: number };
      func: (...args: TArgs) => TResult;
      args?: TArgs;
    }): Promise<Array<{ result?: TResult }>>;
  };
  runtime?: {
    getURL(path: string): string;
  };
}

function getExtApi(): ExtensionApi | undefined {
  const g = globalThis as unknown as { chrome?: ExtensionApi; browser?: ExtensionApi };
  return g.chrome ?? g.browser;
}

function isInspectableHttpUrl(url: string | undefined): boolean {
  return Boolean(url && (url.startsWith("https://") || url.startsWith("http://")));
}

function formatConditionLabel(condition: DetectedProduct["condition"]): string {
  switch (condition) {
    case "open_box":
      return "Open-Box";
    case "refurbished":
      return "Refurbished";
    case "used":
      return "Used / Pre-Owned";
    case "new":
      return "Retail New";
    default:
      return "Ready";
  }
}

function setStatus(text: string): void {
  const el = document.getElementById("status-line");
  if (el) el.textContent = text;
}

function openSafeMidasLootTab(rawUrl: string): void {
  const safeUrl = assertCompliantOutboundUrl(rawUrl);
  const api = getExtApi();
  if (api?.tabs?.create) {
    void api.tabs.create({ url: safeUrl });
  } else {
    window.open(safeUrl, "_blank", "noopener,noreferrer");
  }
}

function setupAccessibleTabs(defaultTab: "butler" | "covenant"): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll<HTMLElement>('[role="tabpanel"]'));

  const activateTab = (target: HTMLButtonElement, moveFocus = false): void => {
    for (const tab of tabs) {
      const selected = tab === target;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
    }
    for (const panel of panels) {
      const match = panel.getAttribute("aria-labelledby") === target.id;
      if (match) {
        panel.removeAttribute("hidden");
        panel.tabIndex = 0;
      } else {
        panel.setAttribute("hidden", "until-found");
        panel.removeAttribute("tabindex");
      }
    }
    if (moveFocus) {
      target.focus();
    }
  };

  for (const tab of tabs) {
    tab.addEventListener("click", () => activateTab(tab, false));
    tab.addEventListener("keydown", (event) => {
      const idx = tabs.indexOf(tab);
      if (event.key === "ArrowRight") {
        event.preventDefault();
        activateTab(tabs[(idx + 1) % tabs.length], true);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        activateTab(tabs[(idx - 1 + tabs.length) % tabs.length], true);
      } else if (event.key === "Home") {
        event.preventDefault();
        activateTab(tabs[0], true);
      } else if (event.key === "End") {
        event.preventDefault();
        activateTab(tabs[tabs.length - 1], true);
      }
    });
  }

  for (const panel of panels) {
    panel.addEventListener("beforematch", () => {
      const labelId = panel.getAttribute("aria-labelledby");
      const matchingTab = tabs.find((t) => t.id === labelId);
      if (matchingTab) activateTab(matchingTab, false);
    });
  }

  const initialId = defaultTab === "covenant" ? "tab-covenant" : "tab-butler";
  const initialTab = tabs.find((t) => t.id === initialId) ?? tabs[0];
  if (initialTab) activateTab(initialTab, false);
}

function renderCovenantAndAudit(): void {
  const headlineEl = document.getElementById("covenant-headline");
  if (headlineEl) headlineEl.textContent = CANONICAL_COVENANT_HEADLINE;

  const listEl = document.getElementById("covenant-list");
  if (listEl) {
    listEl.replaceChildren();
    for (const item of CANONICAL_COVENANT_COMMITMENTS) {
      const li = document.createElement("li");
      const label = document.createElement("span");
      label.className = "covenant-item-label";
      label.textContent = item.label;
      const detail = document.createElement("span");
      detail.className = "covenant-item-detail";
      detail.textContent = item.detail;
      li.append(label, detail);
      listEl.append(li);
    }
  }

  const auditList = document.getElementById("audit-list");
  if (auditList) {
    auditList.replaceChildren();
    for (const line of ANTI_COOKIE_HIJACK_GUARANTEES) {
      const li = document.createElement("li");
      li.textContent = line;
      auditList.append(li);
    }
  }

  const footerNote = document.getElementById("footer-covenant-line");
  if (footerNote) {
    const reinvest = CANONICAL_COVENANT_COMMITMENTS[3];
    footerNote.textContent = `Free forever · Zero merchant ads · Reinvesting revenue (targeting up to 90% through our growth phase) — ${reinvest.label}`;
  }
}

export async function initButlerView(mode: "popup" | "card" = "popup"): Promise<void> {
  const prefs: ButlerPreferences = await loadPreferences();
  setupAccessibleTabs(prefs.defaultTab);
  renderCovenantAndAudit();

  const queryInput = document.getElementById("query-input") as HTMLInputElement | null;
  const priceInput = document.getElementById("price-input") as HTMLInputElement | null;
  const retailerBadge = document.getElementById("retailer-badge");
  const conditionBadge = document.getElementById("condition-badge");
  const coolingSelect = document.getElementById("cooling-select") as HTMLSelectElement | null;

  let currentPrefs = prefs;
  let activeTab: ActiveTabInfo | null = null;
  let currentProduct: DetectedProduct = {
    retailerId: "generic",
    retailerName: "On-Demand Check",
    isSupportedRetailer: false,
    isAmazon: false,
    isProductPage: false,
    url: "",
    title: "",
    cleanQuery: "",
    priceUsd: null,
    condition: "unknown",
    category: "general",
    source: "manual",
  };

  if (coolingSelect) {
    coolingSelect.value = String(currentPrefs.coolingOffHours);
  }

  const renderLadder = (): void => {
    const queryVal = queryInput?.value.trim() ?? currentProduct.cleanQuery;
    const priceVal = parseUsdPrice(priceInput?.value ?? "");
    const effectiveCategory = queryVal ? classifyProductCategory(`${queryVal} ${currentProduct.retailerName}`) : currentProduct.category;

    const ladder = buildSavingsButlerLadder(
      {
        cleanQuery: queryVal,
        priceUsd: priceVal,
        condition: currentProduct.condition,
        category: effectiveCategory,
      },
      currentPrefs.coolingOffHours,
    );

    if (retailerBadge) {
      retailerBadge.textContent = currentProduct.isSupportedRetailer
        ? `${currentProduct.retailerName} Detected`
        : currentProduct.retailerName;
    }
    if (conditionBadge) {
      conditionBadge.textContent = formatConditionLabel(currentProduct.condition);
    }

    const t1Q = document.getElementById("tier1-question");
    if (t1Q) t1Q.textContent = ladder.tier1.promptQuestion;
    const t1Cool = document.getElementById("tier1-cooling");
    if (t1Cool) t1Cool.textContent = ladder.tier1.coolingOffNote;

    const t1List = document.getElementById("tier1-checklist");
    if (t1List) {
      t1List.replaceChildren();
      for (const tip of ladder.tier1.checklist) {
        const li = document.createElement("li");
        li.textContent = tip;
        t1List.append(li);
      }
    }

    const t2Est = document.getElementById("tier2-estimate");
    if (t2Est) t2Est.textContent = ladder.tier2.savingsRangeLabel;

    const t2Channels = document.getElementById("tier2-channels");
    if (t2Channels) {
      t2Channels.replaceChildren();
      for (const ch of ladder.tier2.recommendedChannels) {
        const span = document.createElement("span");
        span.className = "chip";
        span.textContent = ch;
        t2Channels.append(span);
      }
    }

    const t2Warranty = document.getElementById("tier2-warranty");
    if (t2Warranty) {
      t2Warranty.replaceChildren();
      for (const check of ladder.tier2.warrantyChecklist) {
        const li = document.createElement("li");
        li.textContent = check;
        t2Warranty.append(li);
      }
    }
  };

  const applyDetectedProduct = (detected: DetectedProduct): void => {
    currentProduct = detected;
    if (queryInput && detected.cleanQuery) {
      queryInput.value = detected.cleanQuery;
    }
    if (priceInput && detected.priceUsd !== null) {
      priceInput.value = String(detected.priceUsd);
    }
    renderLadder();
  };

  // Query URL parameters first when opened as detached card (card.html?q=...&price=...)
  if (mode === "card") {
    const params = new URLSearchParams(window.location.search);
    const qParam = params.get("q") ?? "";
    const priceParam = parseUsdPrice(params.get("price"));
    const retailerParam = params.get("retailer") ?? "Detached Butler Card";
    applyDetectedProduct({
      ...currentProduct,
      retailerName: retailerParam,
      title: qParam,
      cleanQuery: qParam,
      priceUsd: priceParam,
      category: classifyProductCategory(qParam),
    });
  }

  // On popup open: use activeTab grant to inspect tab.url & tab.title with ZERO network calls
  const api = getExtApi();
  const scanActiveTabDom = async (tabId: number): Promise<boolean> => {
    if (!api?.scripting?.executeScript) return false;
    try {
      const results = await api.scripting.executeScript({
        target: { tabId },
        func: collectPageSnapshotInBrowser,
      });
      const snapshot = results?.[0]?.result as PageSnapshot | undefined;
      if (!snapshot) return false;
      const detected = parseProductFromSnapshot(snapshot);
      applyDetectedProduct(detected);
      setStatus(
        detected.priceUsd !== null
          ? `Read visible price ($${detected.priceUsd}) locally on demand. Zero data sent.`
          : "Read page title locally on demand. Enter a price if you want a refurb estimate.",
      );
      return true;
    } catch {
      setStatus("Could not scan this page (restricted browser page). Enter item & price manually.");
      return false;
    }
  };

  if (mode === "popup" && api?.tabs?.query) {
    try {
      const [tab] = await api.tabs.query({ active: true, currentWindow: true });
      activeTab = tab ?? null;
      if (tab?.url && isInspectableHttpUrl(tab.url)) {
        const initial = parseProductFromUrlAndTitle(tab.url, tab.title ?? "");
        applyDetectedProduct(initial);

        // If user already opted into optional on-demand scripting, enrich with visible DOM price
        if (typeof tab.id === "number" && api.permissions?.contains) {
          const hasScripting = await api.permissions.contains({ permissions: ["scripting"] });
          if (hasScripting) {
            await scanActiveTabDom(tab.id);
          } else if (initial.isSupportedRetailer) {
            setStatus(
              `Detected ${initial.retailerName} via activeTab. Click "Scan Page Price" or type a price — zero background tracking.`,
            );
          }
        }
      } else {
        setStatus("Open any US product page or type an item below. Zero network calls until you click.");
      }
    } catch {
      setStatus("Ready for manual check. Zero network calls until you click.");
    }
  }

  renderLadder();

  // Live local recalculation on input edits
  queryInput?.addEventListener("input", renderLadder);
  priceInput?.addEventListener("input", renderLadder);

  // Optional on-demand DOM scan (requests optional "scripting" synchronously in gesture!)
  document.getElementById("btn-scan-dom")?.addEventListener("click", () => {
    if (!activeTab?.id || !isInspectableHttpUrl(activeTab.url)) {
      setStatus("Switch to a standard product webpage to scan visible price.");
      return;
    }
    const tabId = activeTab.id;
    if (!api?.permissions?.request) {
      void scanActiveTabDom(tabId);
      return;
    }
    // IMPORTANT: Call chrome.permissions.request synchronously as first step in click gesture (no await before it)
    const requestPromise = api.permissions.request({ permissions: ["scripting"] });
    void (async () => {
      try {
        const granted = await requestPromise;
        if (!granted) {
          setStatus("On-demand page scan declined. You can enter the price manually above.");
          return;
        }
        await scanActiveTabDom(tabId);
      } catch {
        setStatus("Could not request on-demand scan permission. Enter price manually.");
      }
    })();
  });

  // Tier 3: Verify Real Prices on MidasLoot (strictly user-click-initiated)
  document.getElementById("btn-check-midasloot")?.addEventListener("click", () => {
    const queryVal = queryInput?.value.trim() ?? currentProduct.cleanQuery;
    const priceVal = parseUsdPrice(priceInput?.value ?? "");
    const ladder = buildSavingsButlerLadder(
      {
        cleanQuery: queryVal,
        priceUsd: priceVal,
        condition: currentProduct.condition,
        category: currentProduct.category,
      },
      currentPrefs.coolingOffHours,
    );
    openSafeMidasLootTab(ladder.tier3.searchUrl);
  });

  // Tier 3 secondary: Savings Calculators (/tools)
  document.getElementById("btn-open-tools")?.addEventListener("click", () => {
    const ladder = buildSavingsButlerLadder(currentProduct, currentPrefs.coolingOffHours);
    openSafeMidasLootTab(ladder.tier3.toolsUrl);
  });

  // Tier 4: Personal Agent (MCP) Install Bridge (/install)
  document.getElementById("btn-install-agent")?.addEventListener("click", () => {
    const ladder = buildSavingsButlerLadder(currentProduct, currentPrefs.coolingOffHours);
    openSafeMidasLootTab(ladder.tier4.installUrl);
  });

  // Tier 4 copy CLI command
  document.getElementById("btn-copy-cli")?.addEventListener("click", async (event) => {
    const btn = event.currentTarget as HTMLButtonElement | null;
    try {
      await navigator.clipboard.writeText("npx -y midasloot-mcp");
      if (btn) {
        btn.textContent = "Copied";
        setTimeout(() => {
          btn.textContent = "Copy CLI";
        }, 1600);
      }
    } catch {
      setStatus("CLI command: npx -y midasloot-mcp");
    }
  });

  // Covenant full disclosure link
  document.getElementById("btn-open-disclosure")?.addEventListener("click", () => {
    openSafeMidasLootTab(buildMidasLootDisclosureUrl());
  });

  // Optional user-triggered Side Card on active page (requests optional "scripting" synchronously)
  document.getElementById("btn-pin-sidecard")?.addEventListener("click", () => {
    if (!activeTab?.id || !isInspectableHttpUrl(activeTab.url)) {
      setStatus("Switch to a standard shopping webpage to pin the floating side card.");
      return;
    }
    const tabId = activeTab.id;
    const queryVal = queryInput?.value.trim() ?? currentProduct.cleanQuery;
    const priceVal = parseUsdPrice(priceInput?.value ?? "");
    const ladder = buildSavingsButlerLadder(
      {
        cleanQuery: queryVal,
        priceUsd: priceVal,
        condition: currentProduct.condition,
        category: classifyProductCategory(`${queryVal} ${currentProduct.retailerName}`),
      },
      currentPrefs.coolingOffHours,
    );
    const payload: SideCardPayload = {
      retailerName: currentProduct.retailerName,
      query: queryVal,
      priceUsd: priceVal,
      ladder,
      covenantHeadline: CANONICAL_COVENANT_HEADLINE,
      covenantCommitments: CANONICAL_COVENANT_COMMITMENTS,
    };

    const injectCard = async (): Promise<void> => {
      if (!api?.scripting?.executeScript) {
        setStatus("Scripting API unavailable in this context. Use Detached Card instead.");
        return;
      }
      try {
        await api.scripting.executeScript({
          target: { tabId },
          func: mountReadOnlySideCard,
          args: [payload],
        });
        setStatus("Pinned read-only side card on this tab. Press Esc or × to close.");
      } catch {
        setStatus("Cannot pin card on restricted pages. Use Detached Card instead.");
      }
    };

    if (!api?.permissions?.request) {
      void injectCard();
      return;
    }

    const permPromise = api.permissions.request({ permissions: ["scripting"] });
    void (async () => {
      try {
        const granted = await permPromise;
        if (!granted) {
          setStatus("Permission declined. Try Open Detached Card for zero page injection.");
          return;
        }
        await injectCard();
      } catch {
        setStatus("Unable to pin side card. Use Open Detached Card instead.");
      }
    })();
  });

  // Standalone Detached Card (works with zero scripting permission)
  document.getElementById("btn-open-fullcard")?.addEventListener("click", () => {
    const queryVal = queryInput?.value.trim() ?? currentProduct.cleanQuery;
    const priceVal = parseUsdPrice(priceInput?.value ?? "");
    const params = new URLSearchParams();
    if (queryVal) params.set("q", queryVal);
    if (priceVal !== null) params.set("price", String(priceVal));
    params.set("retailer", currentProduct.retailerName);

    const baseCardUrl = api?.runtime?.getURL ? api.runtime.getURL("card.html") : "card.html";
    const fullUrl = `${baseCardUrl}?${params.toString()}`;
    if (api?.tabs?.create) {
      void api.tabs.create({ url: fullUrl });
    } else {
      window.open(fullUrl, "_blank", "noopener,noreferrer");
    }
  });

  // Local-only cooling-off preference
  coolingSelect?.addEventListener("change", async () => {
    const raw = Number.parseInt(coolingSelect.value, 10);
    const hours = raw === 24 || raw === 48 || raw === 72 ? raw : 72;
    currentPrefs = await savePreferences({ coolingOffHours: hours });
    renderLadder();
  });
}

if (typeof document !== "undefined" && !document.body.classList.contains("standalone-card")) {
  document.addEventListener("DOMContentLoaded", () => {
    void initButlerView("popup");
  });
}
