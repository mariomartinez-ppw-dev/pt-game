import { en } from './en';
import { es, type Strings } from './es';

export type { Strings };
export type Lang = 'es' | 'en';
/** A language choice in settings: a fixed language, or follow the device. */
export type LangChoice = Lang | 'auto';

export const strings: Record<Lang, Strings> = { es, en };

/** Each language is named in itself, so it can be found from any UI language. */
export const LANGUAGE_NAMES: Record<Lang, string> = { es: 'Español', en: 'English' };

export function isLang(value: unknown): value is Lang {
  return value === 'es' || value === 'en';
}

/**
 * Picks the UI language: the stored choice from settings, otherwise the
 * device's primary language (Spanish for any `es*`, else English).
 */
export function resolveLanguage(stored: Lang | undefined, deviceLanguages: readonly string[]): Lang {
  if (stored) return stored;
  return (deviceLanguages[0] ?? '').toLowerCase().startsWith('es') ? 'es' : 'en';
}
