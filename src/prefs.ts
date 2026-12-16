import { isLang, type Lang } from './i18n';

// Only user preferences are persisted. Exploration state never is.
const KEY = 'pt-game:prefs';
const VERSION = 1;

/** Longest name accepted for the printed title. */
export const NAME_MAX = 40;

export interface Prefs {
  lang?: Lang;
  /** The name on the printed sheet's title, remembered for next time (GDD §5.3). */
  printName?: string;
}

/** Reads stored preferences; anything unknown or damaged is left out. */
export function parsePrefs(raw: string | null): Prefs {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as { v?: number; data?: { lang?: unknown; printName?: unknown } };
    if (parsed.v !== VERSION || !parsed.data) return {};
    const prefs: Prefs = {};
    if (isLang(parsed.data.lang)) prefs.lang = parsed.data.lang;
    const name = parsed.data.printName;
    if (typeof name === 'string' && name.trim()) prefs.printName = name.trim().slice(0, NAME_MAX);
    return prefs;
  } catch {
    return {};
  }
}

export function loadPrefs(): Prefs {
  try {
    return parsePrefs(localStorage.getItem(KEY));
  } catch {
    return {};
  }
}

export function savePrefs(prefs: Prefs): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ v: VERSION, data: prefs }));
  } catch {
    // Storage unavailable (private mode, quota): preferences just don't persist.
  }
}
