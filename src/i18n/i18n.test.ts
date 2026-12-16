import { describe, expect, it } from 'vitest';
import { resolveLanguage, strings } from '.';
import { PAINT_COLORS } from '../workshop';

describe('resolveLanguage', () => {
  it('prefers the language chosen in settings', () => {
    expect(resolveLanguage('en', ['es-MX'])).toBe('en');
    expect(resolveLanguage('es', ['en-US'])).toBe('es');
  });

  it('otherwise follows the device: Spanish for any es-*, English otherwise', () => {
    expect(resolveLanguage(undefined, ['es-419'])).toBe('es');
    expect(resolveLanguage(undefined, ['ES'])).toBe('es');
    expect(resolveLanguage(undefined, ['fr-FR', 'es'])).toBe('en');
    expect(resolveLanguage(undefined, [])).toBe('en');
  });
});

describe('strings', () => {
  it('has the same keys in every language', () => {
    expect(Object.keys(strings.en).sort()).toEqual(Object.keys(strings.es).sort());
  });

  it('has no empty texts', () => {
    for (const table of Object.values(strings)) {
      for (const value of Object.values(table)) {
        // Text functions take different arguments; sample values fit them all.
        const text =
          typeof value === 'function' ? (value as (...args: unknown[]) => string)(2, 3, '6') : value;
        expect(text.trim()).not.toBe('');
      }
    }
  });
});

describe('palette names', () => {
  it('names every color of the palette, each one differently', () => {
    for (const table of Object.values(strings)) {
      const names = PAINT_COLORS.map((_, i) => table.colorName(i + 1));
      expect(new Set(names).size).toBe(PAINT_COLORS.length);
    }
    expect(strings.en.colorName(4)).toBe(PAINT_COLORS[3]);
    expect(strings.es.colorName(4)).toBe('verde');
  });
});
