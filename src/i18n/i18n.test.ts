import { describe, expect, it } from 'vitest';
import { resolveLanguage, strings } from '.';

describe('resolveLanguage', () => {
  it('prefers an explicit URL choice', () => {
    expect(resolveLanguage('en', 'es', ['es-AR'])).toBe('en');
  });

  it('then the stored preference', () => {
    expect(resolveLanguage(null, 'en', ['es-MX'])).toBe('en');
    expect(resolveLanguage('auto', 'es', ['en-US'])).toBe('es');
  });

  it('then the device language: Spanish for any es-*, English otherwise', () => {
    expect(resolveLanguage(null, undefined, ['es-419'])).toBe('es');
    expect(resolveLanguage(null, undefined, ['ES'])).toBe('es');
    expect(resolveLanguage(null, undefined, ['fr-FR', 'es'])).toBe('en');
    expect(resolveLanguage(null, undefined, [])).toBe('en');
  });
});

describe('strings', () => {
  it('has the same keys in every language', () => {
    expect(Object.keys(strings.en).sort()).toEqual(Object.keys(strings.es).sort());
  });

  it('has no empty texts', () => {
    for (const table of Object.values(strings)) {
      for (const value of Object.values(table)) {
        const text = typeof value === 'function' ? value(2, 3, '6') : value;
        expect(text.trim()).not.toBe('');
      }
    }
  });
});
