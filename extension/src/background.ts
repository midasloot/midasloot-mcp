/**
 * Minimal Auditable MV3 Background Worker for MidasLoot Extension.
 *
 * ZERO-EVIL AUDIT SUMMARY:
 * - Zero global mutable state.
 * - Zero tab/navigation listeners (never monitors browsing).
 * - Zero webRequest/cookie/history listeners.
 * - Zero network fetch calls.
 * - Only initializes local UI preference defaults on install.
 */

import { DEFAULT_PREFERENCES, loadPreferences, savePreferences } from "./storage.js";

interface RuntimeOnInstalledEvent {
  addListener(callback: (details: { reason: string }) => void): void;
}

function getRuntime(): { onInstalled?: RuntimeOnInstalledEvent } | undefined {
  const g = globalThis as unknown as {
    chrome?: { runtime?: { onInstalled?: RuntimeOnInstalledEvent } };
    browser?: { runtime?: { onInstalled?: RuntimeOnInstalledEvent } };
  };
  return g.chrome?.runtime ?? g.browser?.runtime;
}

const runtime = getRuntime();
if (runtime?.onInstalled) {
  runtime.onInstalled.addListener((details) => {
    if (details.reason !== "install") return;
    void (async () => {
      try {
        const current = await loadPreferences();
        await savePreferences({
          coolingOffHours: current.coolingOffHours ?? DEFAULT_PREFERENCES.coolingOffHours,
          defaultTab: current.defaultTab ?? DEFAULT_PREFERENCES.defaultTab,
          showZeroEvilBadge: current.showZeroEvilBadge ?? DEFAULT_PREFERENCES.showZeroEvilBadge,
        });
      } catch {
        // Ignore storage initialization errors in restricted contexts
      }
    })();
  });
}
