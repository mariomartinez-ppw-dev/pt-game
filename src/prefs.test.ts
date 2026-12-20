import { describe, expect, it } from 'vitest';
import { NAME_MAX, parsePrefs } from './prefs';

const stored = (data: unknown, v = 1) => JSON.stringify({ v, data });

describe('parsePrefs', () => {
  it('reads the language and the printed name', () => {
    expect(parsePrefs(stored({ lang: 'en', printName: 'Juan' }))).toEqual({ lang: 'en', printName: 'Juan' });
  });

  it('keeps older preferences without a name working', () => {
    expect(parsePrefs(stored({ lang: 'es' }))).toEqual({ lang: 'es' });
  });

  it('trims the name, drops a blank one and caps its length', () => {
    expect(parsePrefs(stored({ printName: '  Ana  ' }))).toEqual({ printName: 'Ana' });
    expect(parsePrefs(stored({ printName: '   ' }))).toEqual({});
    expect(parsePrefs(stored({ printName: 'x'.repeat(99) })).printName).toHaveLength(NAME_MAX);
  });

  it('remembers that the welcome screen was passed', () => {
    expect(parsePrefs(stored({ welcomed: true }))).toEqual({ welcomed: true });
    expect(parsePrefs(stored({ welcomed: 'yes' }))).toEqual({});
  });

  it('ignores missing, foreign or damaged data', () => {
    expect(parsePrefs(null)).toEqual({});
    expect(parsePrefs('nope')).toEqual({});
    expect(parsePrefs(stored({ lang: 'fr', printName: 42 }))).toEqual({});
    expect(parsePrefs(stored({ lang: 'es' }, 2))).toEqual({});
  });
});
