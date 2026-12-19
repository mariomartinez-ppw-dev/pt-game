import { describe, expect, it } from 'vitest';
import { product, TABLE_SIZE, twinQuestions } from './math';
import { formatRoute, openRoute, parseRoute } from './route';
import { applyPatch, initialState, type Mode, type State } from './state';

const MODES: Mode[] = ['table', 'sum', 'cover', 'build', 'swap', 'twins', 'diagonal', 'paint'];

const open = (hash: string, from: State = initialState, random = () => 0): State => {
  const route = parseRoute(hash);
  if (!route) throw new Error(`invalid route ${hash}`);
  return applyPatch(from, openRoute(from, route, random));
};

describe('parseRoute', () => {
  it('reads the mode and both guides', () => {
    expect(parseRoute('#sum/7x6')).toEqual({ mode: 'sum', row: 7, col: 6 });
    expect(parseRoute('cover/10x1')).toEqual({ mode: 'cover', row: 10, col: 1 });
  });

  it('reads a single guide without inventing the other', () => {
    expect(parseRoute('#sum/7x')).toEqual({ mode: 'sum', row: 7, col: 0 });
    expect(parseRoute('#sum/x6')).toEqual({ mode: 'sum', row: 0, col: 6 });
  });

  it('reads a mode alone, and an empty hash as the plain table', () => {
    expect(parseRoute('#cover')).toEqual({ mode: 'cover', row: 0, col: 0 });
    expect(parseRoute('')).toEqual({ mode: 'table', row: 0, col: 0 });
    expect(parseRoute('#')).toEqual({ mode: 'table', row: 0, col: 0 });
  });

  it('rejects anything invalid or out of range', () => {
    for (const hash of [
      '#nope',
      '#Sum/7x6',
      '#sum/0x6',
      '#sum/11x6',
      '#sum/07x6',
      '#sum/7x6x',
      '#sum/7-6',
      '#sum/7x6/more',
      '#sum/ax6',
      '#sum/7.5x6',
      '#sum/',
    ]) {
      expect(parseRoute(hash), hash).toBeNull();
    }
  });
});

describe('formatRoute', () => {
  it('keeps the plain table without guides as a clean address', () => {
    expect(formatRoute(initialState)).toBe('');
  });

  it('writes the mode and the placed guides', () => {
    const at = (mode: Mode, row: number, col: number) => formatRoute({ ...initialState, mode, row, col });
    expect(at('table', 7, 6)).toBe('#table/7x6');
    expect(at('sum', 7, 0)).toBe('#sum/7x');
    expect(at('sum', 0, 6)).toBe('#sum/x6');
    expect(at('cover', 0, 0)).toBe('#cover');
  });

  it('writes only the mode in paint and build, where the guides are put away', () => {
    expect(formatRoute({ ...initialState, mode: 'paint', row: 7, col: 6 })).toBe('#paint');
    expect(formatRoute({ ...initialState, mode: 'build', row: 7, col: 6 })).toBe('#build');
  });

  it('round-trips every mode and every guide position', () => {
    for (const mode of MODES.filter((m) => m !== 'paint' && m !== 'build')) {
      for (let row = 0; row <= TABLE_SIZE; row++) {
        for (let col = 0; col <= TABLE_SIZE; col++) {
          const state = { ...initialState, mode, row, col };
          expect(parseRoute(formatRoute(state)), `${mode} ${row}×${col}`).toEqual({ mode, row, col });
        }
      }
    }
  });
});

describe('openRoute', () => {
  it('opens the mode with its guides, as if chosen in the menu', () => {
    const state = open('#table/7x6');
    expect(state).toMatchObject({ mode: 'table', row: 7, col: 6 });
  });

  it('opens a sum at zero: the step never travels', () => {
    expect(open('#sum/3x8')).toMatchObject({ mode: 'sum', row: 3, col: 8, sum: 0, sumShape: 'numbers' });
  });

  it('opens cover with the crossing hidden, even from a revealed one', () => {
    const revealed: State = { ...initialState, mode: 'cover', row: 7, col: 8, revealed: true };
    expect(open('#cover/7x8', revealed)).toMatchObject({ mode: 'cover', row: 7, col: 8, revealed: false });
  });

  it('never opens a curiosity shown', () => {
    const shown: State = { ...initialState, mode: 'diagonal', row: 4, col: 4, shown: true, edge: 'grow' };
    expect(open('#diagonal/4x4', shown)).toMatchObject({ row: 4, col: 4, shown: false, edge: null });
  });

  it('keeps a twins question found exactly twice', () => {
    const [cell] = twinQuestions();
    expect(open(`#twins/${cell.row}x${cell.col}`)).toMatchObject({ mode: 'twins', ...cell, shown: false });
  });

  it('draws a twins question for any other cell, or none', () => {
    const asked = (state: State) => twinQuestions().some((c) => c.row === state.row && c.col === state.col);
    for (const hash of ['#twins/3x8', '#twins/5x5', '#twins/3x', '#twins']) {
      const state = open(hash);
      expect(asked(state), hash).toBe(true);
      expect(product(state.row, state.col)).toBeGreaterThan(0);
    }
  });

  it('keeps any diagonal cell, and draws a square without one', () => {
    expect(open('#diagonal/3x7')).toMatchObject({ mode: 'diagonal', row: 3, col: 7 });
    const drawn = open('#diagonal/x7');
    expect(drawn.row).toBe(drawn.col);
    expect(drawn.row).toBeGreaterThanOrEqual(2);
  });

  it('opens paint without guides', () => {
    expect(open('#paint')).toMatchObject({ mode: 'paint', row: 0, col: 0 });
  });

  it('opens build with nothing picked; a link never carries what was built', () => {
    expect(open('#build')).toMatchObject({ mode: 'build', picked: null });
    expect(parseRoute('#build/4x6')).toEqual({ mode: 'build', row: 4, col: 6 });
  });

  it('writes back the route it opened', () => {
    for (const hash of ['', '#table/7x6', '#sum/3x8', '#cover/7x', '#swap/4x6', '#diagonal/4x4', '#paint', '#build']) {
      expect(formatRoute(open(hash))).toBe(hash);
    }
  });
});
