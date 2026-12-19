/**
 * Strict Local-Only Preference Store (chrome.storage.local ONLY).
 *
 * ZERO-EVIL & AMAZON COMPLIANCE:
 * - NEVER uses chrome.storage.sync (zero cloud upload).
 * - NEVER stores browsing history, visited URLs, cookies, or Amazon price history.
 * - Allowlists strictly 3 lightweight UI preference keys.
 */

export interface ButlerPreferences {
  readonly coolingOffHours: 24 | 48 | 72;
  readonly defaultTab: "butler" | "covenant";
  readonly showZeroEvilBadge: boolean;
}

export const DEFAULT_PREFERENCES: ButlerPreferences = {
  coolingOffHours: 72,
  defaultTab: "butler",
  showZeroEvilBadge: true,
};

export const ALLOWED_STORAGE_KEYS = new Set<string>([
  "coolingOffHours",
  "defaultTab",
  "showZeroEvilBadge",
]);

const FORBIDDEN_STORAGE_KEY_RE =
  /price|history|amazon|asin|url|cookie|track|browse|visit|telemetry|session_id|user_id/i;

export function assertSafeStorageKey(key: string): void {
  if (!ALLOWED_STORAGE_KEYS.has(key) || FORBIDDEN_STORAGE_KEY_RE.test(key)) {
    throw new Error(
      `Blocked forbidden storage key "${key}". MidasLoot stores only local UI preferences — never browsing or price history.`,
    );
  }
}

interface MinimalStorageArea {
  get(keys: string[]): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
}

function getLocalStorageArea(): MinimalStorageArea | null {
  const g = globalThis as unknown as {
    chrome?: { storage?: { local?: MinimalStorageArea } };
    browser?: { storage?: { local?: MinimalStorageArea } };
  };
  return g.chrome?.storage?.local ?? g.browser?.storage?.local ?? null;
}

export async function loadPreferences(area?: MinimalStorageArea | null): Promise<ButlerPreferences> {
  const store = area ?? getLocalStorageArea();
  if (!store) return { ...DEFAULT_PREFERENCES };

  try {
    const raw = await store.get([...ALLOWED_STORAGE_KEYS]);
    const hours = raw.coolingOffHours;
    const tab = raw.defaultTab;
    const badge = raw.showZeroEvilBadge;

    return {
      coolingOffHours: hours === 24 || hours === 48 || hours === 72 ? hours : DEFAULT_PREFERENCES.coolingOffHours,
      defaultTab: tab === "butler" || tab === "covenant" ? tab : DEFAULT_PREFERENCES.defaultTab,
      showZeroEvilBadge: typeof badge === "boolean" ? badge : DEFAULT_PREFERENCES.showZeroEvilBadge,
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export async function savePreferences(
  patch: Partial<ButlerPreferences>,
  area?: MinimalStorageArea | null,
): Promise<ButlerPreferences> {
  const sanitized: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(patch)) {
    assertSafeStorageKey(k);
    sanitized[k] = v;
  }

  const store = area ?? getLocalStorageArea();
  if (store && Object.keys(sanitized).length > 0) {
    await store.set(sanitized);
  }
  return loadPreferences(store);
}
