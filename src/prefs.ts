import { isLang, type Lang } from './i18n';

// Only user preferences are persisted. Exploration state never is.
const KEY = 'pt-game:prefs';
const VERSION = 1;

export interface Prefs {
  lang?: Lang;
}

export function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as { v?: number; data?: { lang?: unknown } };
    if (parsed.v !== VERSION || !parsed.data) return {};
    return isLang(parsed.data.lang) ? { lang: parsed.data.lang } : {};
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
