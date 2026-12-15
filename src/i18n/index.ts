import { en } from './en';
import { es, type Strings } from './es';

export type { Strings };
export type Lang = 'es' | 'en';

export const strings: Record<Lang, Strings> = { es, en };

export function isLang(value: unknown): value is Lang {
  return value === 'es' || value === 'en';
}

/**
 * Picks the UI language: explicit URL choice, then stored preference,
 * then the device's primary language (Spanish for any `es*`, else English).
 */
export function resolveLanguage(
  param: string | null,
  stored: Lang | undefined,
  deviceLanguages: readonly string[],
): Lang {
  if (isLang(param)) return param;
  if (stored) return stored;
  return (deviceLanguages[0] ?? '').toLowerCase().startsWith('es') ? 'es' : 'en';
}
