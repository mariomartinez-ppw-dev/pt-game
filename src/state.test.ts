import { describe, expect, it, vi } from 'vitest';
import { strings } from './i18n';
import { resultText } from './result';
import { product } from './math';
import {
  addStep,
  cellView,
  clampIndex,
  createStore,
  initialState,
  removeStep,
  reveal,
  setMode,
  setSumShape,
  showCuriosity,
  diagonalQuestion,
  diagonalView,
  growSquare,
  shrinkSquare,
  startDiagonal,
  tapDiagonal,
  startTwins,
  summarize,
  tapTwins,
  twinQuestion,
  twinsView,
  sumView,
  swapView,
  type State,
} from './state';

/** A state; the mode defaults to 'sum' when the sum is open, else 'table'. */
const at = (
  row: number,
  col: number,
  sum: number | null = null,
  mode: State['mode'] = sum === null ? 'table' : 'sum',
): State => ({ mode, row, col, sum, sumShape: 'numbers', revealed: false, rolling: false, shown: false, tried: [], edge: null });

describe('store', () => {
  it('starts in the plain table: guides parked, sum closed', () => {
    expect(createStore().get()).toEqual(initialState);
    expect(initialState).toEqual(at(0, 0, null, 'table'));
  });

  it('moves each guide independently', () => {
    const store = createStore();
    store.set({ row: 7 });
    expect(store.get()).toEqual(at(7, 0));
    store.set({ col: 6 });
    expect(store.get()).toEqual(at(7, 6));
    store.set({ col: 3 });
    expect(store.get()).toEqual(at(7, 3));
  });

  it('clamps guide indexes to 0..10', () => {
    const store = createStore();
    store.set({ row: 42, col: -3 });
    expect(store.get()).toEqual(at(10, 0));
    expect(clampIndex(Number.NaN)).toBe(0);
    expect(clampIndex(4.7)).toBe(4);
  });

  it('notifies only on real changes', () => {
    const store = createStore();
    const listener = vi.fn();
    store.subscribe(listener);
    store.set({ row: 4 });
    store.set({ row: 4 });
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe('cellView', () => {
  it('marks the crossing as selected and the bands as in row/col', () => {
    const state = at(7, 6);
    expect(cellView(state, 7, 6)).toMatchObject({ text: '42', inRow: true, inCol: true, selected: true });
    expect(cellView(state, 7, 2)).toMatchObject({ inRow: true, inCol: false, selected: false });
    expect(cellView(state, 3, 6)).toMatchObject({ inRow: false, inCol: true, selected: false });
  });

  it('selects nothing with a single guide', () => {
    const state = at(7, 0);
    for (let col = 1; col <= 10; col++) expect(cellView(state, 7, col).selected).toBe(false);
  });

  it('marks the row cells reached by the sum', () => {
    const state = at(4, 6, 2);
    expect(cellView(state, 4, 1).visited).toBe(true);
    expect(cellView(state, 4, 2).visited).toBe(true);
    expect(cellView(state, 4, 3).visited).toBe(false);
    expect(cellView(state, 2, 6).visited).toBe(false);
    expect(cellView(state, 3, 2).visited).toBe(false);
    expect(cellView(at(4, 6, 0), 4, 1).visited).toBe(false);
    expect(cellView(at(4, 6), 4, 1).visited).toBe(false);
  });

  it('marks no guide or crossing in paint mode, but still shows every product', () => {
    const state = at(7, 6, null, 'paint');
    for (let row = 1; row <= 10; row++) {
      for (let col = 1; col <= 10; col++) {
        expect(cellView(state, row, col)).toMatchObject({
          text: String(product(row, col)),
          inRow: false,
          inCol: false,
          selected: false,
          hidden: false,
        });
      }
    }
  });
});

describe('summarize and result text', () => {
  const es = strings.es;
  const en = strings.en;

  it('never invents the missing factor', () => {
    expect(summarize(at(0, 0))).toEqual({ kind: 'none' });
    expect(summarize(at(7, 0))).toEqual({ kind: 'row', row: 7 });
    expect(summarize(at(0, 6))).toEqual({ kind: 'col', col: 6 });
  });

  it('describes the crossing in both languages', () => {
    expect(resultText(at(7, 6), es)).toBe('7 × 6 = 42');
    expect(resultText(at(7, 6), en)).toBe('7 × 6 = 42');
    expect(resultText(at(7, 0), es)).toBe('Fila del 7');
    expect(resultText(at(0, 6), en)).toBe('Column 6');
    expect(resultText(initialState, es)).toBe('Tocar una casilla o deslizar una guía');
  });

  it('keeps the "row = groups" convention in accessible labels', () => {
    expect(es.cellLabel(4, 6, '24')).toBe('4 grupos de 6: 24');
    expect(es.cellLabel(1, 6, '6')).toBe('1 grupo de 6: 6');
    expect(en.cellLabel(4, 6, '24')).toBe('4 groups of 6: 24');
    expect(en.cellLabel(1, 6, '6')).toBe('1 group of 6: 6');
  });
});

describe('modes', () => {
  it('opens the sum at zero when choosing the sum mode on a selected cell', () => {
    const store = createStore();
    store.set({ row: 4, col: 6 });
    store.set(setMode('sum'));
    expect(store.get()).toEqual(at(4, 6, 0));
  });

  it('in sum mode, waits for both guides and then opens at zero', () => {
    const store = createStore();
    store.set(setMode('sum'));
    expect(store.get()).toEqual(at(0, 0, null, 'sum'));
    expect(sumView(store.get())).toBeNull();
    store.set({ row: 4 });
    expect(store.get().sum).toBeNull();
    store.set({ col: 6 });
    expect(store.get()).toEqual(at(4, 6, 0));
  });

  it('never opens the sum in table mode', () => {
    const store = createStore();
    store.set({ row: 4, col: 6, sum: 3 });
    expect(store.get()).toEqual(at(4, 6));
  });

  it('back to the table closes the sum and keeps the selection', () => {
    const store = createStore();
    store.set({ row: 4, col: 6 });
    store.set(setMode('sum'));
    store.set(addStep(store.get()));
    store.set(setMode('table'));
    expect(store.get()).toEqual(at(4, 6));
  });

  it('choosing the sum mode again starts it fresh', () => {
    const store = createStore();
    store.set({ row: 4, col: 6 });
    store.set(setMode('sum'));
    store.set(addStep(store.get()));
    store.set(setMode('sum'));
    expect(store.get()).toEqual(at(4, 6, 0));
  });

  it('keeps 4 × 6 across every mode, with one mode at a time', () => {
    const store = createStore();
    store.set({ row: 4, col: 6 });
    for (const mode of ['sum', 'cover', 'swap', 'paint', 'table'] as const) {
      store.set(setMode(mode));
      expect(store.get()).toMatchObject({ mode, row: 4, col: 6 });
    }
  });
});

describe('sum card', () => {
  /** Chooses the sum mode on row × col and returns the store. */
  function sumOn(row: number, col: number) {
    const store = createStore();
    store.set({ row, col });
    store.set(setMode('sum'));
    return store;
  }
  const add = (store: ReturnType<typeof createStore>) => store.set(addStep(store.get()));
  const remove = (store: ReturnType<typeof createStore>) => store.set(removeStep(store.get()));

  it('opens at zero steps', () => {
    const view = sumView(sumOn(3, 4).get());
    expect(view).toMatchObject({ added: 0, steps: 4, term: 3, terms: [], total: '0', canAdd: true, canRemove: false });
  });

  it('builds 3 × 4 along the row as 3 + 3 + 3 + 3 (3, 6, 9, 12), then stops', () => {
    const store = sumOn(3, 4);
    const totals: string[] = [];
    for (let i = 0; i < 6; i++) {
      add(store);
      totals.push(sumView(store.get())!.total);
    }
    expect(totals).toEqual(['3', '6', '9', '12', '12', '12']);
    expect(sumView(store.get())).toMatchObject({ added: 4, terms: [3, 3, 3, 3], canAdd: false, canRemove: true });
  });

  it('reads every running total from the row: row × 1, row × 2, …', () => {
    for (let row = 1; row <= 10; row++) {
      for (let col = 1; col <= 10; col++) {
        const store = sumOn(row, col);
        for (let step = 1; step <= col; step++) {
          add(store);
          expect(sumView(store.get())!.total).toBe(String(row * step));
        }
      }
    }
  });

  it('walks back down to zero and no further', () => {
    const store = sumOn(3, 4);
    for (let i = 0; i < 4; i++) add(store);
    const totals: string[] = [];
    for (let i = 0; i < 5; i++) {
      remove(store);
      totals.push(sumView(store.get())!.total);
    }
    expect(totals).toEqual(['9', '6', '3', '0', '0']);
  });

  it('handles the edges: 1 × 1 and 10 × 10', () => {
    const one = sumOn(1, 1);
    add(one);
    expect(sumView(one.get())).toMatchObject({ terms: [1], total: '1', canAdd: false });

    const ten = sumOn(10, 10);
    for (let i = 0; i < 10; i++) add(ten);
    expect(sumView(ten.get())).toMatchObject({ terms: Array(10).fill(10), total: '100', canAdd: false });
    for (let i = 0; i < 10; i++) remove(ten);
    expect(sumView(ten.get())).toMatchObject({ added: 0, total: '0' });
  });

  it('restarts at zero when a guide moves, and keeps the card open', () => {
    const store = sumOn(4, 6);
    add(store);
    add(store);
    store.set({ row: 5 });
    expect(store.get()).toEqual(at(5, 6, 0));
    add(store);
    store.set({ col: 7 });
    expect(store.get()).toEqual(at(5, 7, 0));
  });

  it('has no swap: the card is the sum alone', () => {
    expect(Object.keys(sumView(sumOn(4, 6).get())!).sort()).toEqual(
      ['added', 'canAdd', 'canRemove', 'shape', 'steps', 'term', 'terms', 'total'],
    );
  });
});

describe('sum squares tab', () => {
  function squaresOn(row: number, col: number, steps: number) {
    const store = createStore();
    store.set({ row, col });
    store.set(setMode('sum'));
    store.set(setSumShape('squares'));
    for (let i = 0; i < steps; i++) store.set(addStep(store.get()));
    return store;
  }
  /** The cells marked as squares, as "r×c". */
  const squares = (state: State) => {
    const found: string[] = [];
    for (let r = 1; r <= 10; r++) {
      for (let c = 1; c <= 10; c++) if (cellView(state, r, c).square) found.push(`${r}×${c}`);
    }
    return found;
  };

  it('always starts on numbers, with no squares', () => {
    const store = createStore();
    store.set({ row: 3, col: 4 });
    store.set(setMode('sum'));
    expect(store.get().sumShape).toBe('numbers');
    store.set(addStep(store.get()));
    expect(squares(store.get())).toEqual([]);
  });

  it('fills the rectangle column by column, from 1 × 1 to the sum cell', () => {
    expect(squares(squaresOn(3, 4, 0).get())).toEqual([]);
    expect(squares(squaresOn(3, 4, 1).get())).toEqual(['1×1', '2×1', '3×1']);
    expect(squares(squaresOn(3, 4, 2).get())).toEqual(['1×1', '1×2', '2×1', '2×2', '3×1', '3×2']);
  });

  it('has as many squares as the running total, for every operation and step', () => {
    for (let row = 1; row <= 10; row++) {
      for (let col = 1; col <= 10; col++) {
        const store = squaresOn(row, col, 0);
        for (let step = 1; step <= col; step++) {
          store.set(addStep(store.get()));
          const state = store.get();
          expect(squares(state).length).toBe(Number(sumView(state)!.total));
        }
      }
    }
  });

  it('keeps numbers only on the visited row: the running total', () => {
    const state = squaresOn(3, 4, 2).get();
    expect(cellView(state, 3, 2)).toMatchObject({ square: true, visited: true, text: '6' });
    expect(cellView(state, 2, 2)).toMatchObject({ square: true, visited: false });
  });

  it('switching tabs keeps the step; moving a guide restarts it and keeps the tab', () => {
    const store = squaresOn(3, 4, 2);
    store.set(setSumShape('numbers'));
    expect(store.get().sum).toBe(2);
    store.set(setSumShape('squares'));
    store.set({ col: 5 });
    expect(store.get()).toMatchObject({ sum: 0, sumShape: 'squares' });
  });

  it('goes back to numbers when the mode is chosen again or left', () => {
    const store = squaresOn(3, 4, 2);
    store.set(setMode('sum'));
    expect(store.get().sumShape).toBe('numbers');
    store.set(setSumShape('squares'));
    store.set(setMode('table'));
    expect(store.get().sumShape).toBe('numbers');
    expect(store.get()).toEqual(at(3, 4));
  });

  it('only exists in sum mode', () => {
    const store = createStore();
    store.set({ row: 3, col: 4 });
    store.set(setSumShape('squares'));
    expect(store.get().sumShape).toBe('numbers');
  });
});

describe('cover mode', () => {
  /** Chooses the cover mode on row × col and returns the store. */
  function coverOn(row: number, col: number) {
    const store = createStore();
    store.set({ row, col });
    store.set(setMode('cover'));
    return store;
  }

  it('hides only the crossing, for every one of the 100 cells', () => {
    for (let row = 1; row <= 10; row++) {
      for (let col = 1; col <= 10; col++) {
        const state = coverOn(row, col).get();
        for (let r = 1; r <= 10; r++) {
          for (let c = 1; c <= 10; c++) {
            const view = cellView(state, r, c);
            const isCrossing = r === row && c === col;
            expect(view.hidden).toBe(isCrossing);
            expect(view.text).toBe(isCrossing ? '?' : String(product(r, c)));
          }
        }
      }
    }
  });

  it('keeps the product out of the result strip in both languages', () => {
    const state = coverOn(7, 8).get();
    expect(summarize(state)).toEqual({ kind: 'product', row: 7, col: 8, text: '?' });
    expect(resultText(state, strings.es)).toBe('7 × 8 = ?');
    expect(resultText(state, strings.en)).toBe('7 × 8 = ?');
    expect(strings.es.cellHidden(7, 8)).not.toContain('56');
    expect(strings.en.cellHidden(7, 8)).not.toContain('56');
  });

  it('reveals the crossing, and moving a guide asks a new, covered question', () => {
    const store = coverOn(7, 8);
    store.set(reveal());
    expect(cellView(store.get(), 7, 8)).toMatchObject({ text: '56', hidden: false });
    store.set({ col: 9 });
    expect(cellView(store.get(), 7, 9)).toMatchObject({ text: '?', hidden: true });
    expect(cellView(store.get(), 7, 8)).toMatchObject({ text: '56', hidden: false });
  });

  it('waits for both guides: with one guide there is nothing to cover', () => {
    const store = createStore();
    store.set(setMode('cover'));
    store.set({ row: 7 });
    for (let c = 1; c <= 10; c++) expect(cellView(store.get(), 7, c).hidden).toBe(false);
    store.set(reveal());
    expect(store.get().revealed).toBe(false);
    store.set({ col: 8 });
    expect(cellView(store.get(), 7, 8).hidden).toBe(true);
  });

  it('never hides or reveals outside the cover mode', () => {
    const store = createStore();
    store.set({ row: 7, col: 8 });
    store.set(reveal());
    expect(store.get().revealed).toBe(false);
    expect(cellView(store.get(), 7, 8)).toMatchObject({ text: '56', hidden: false });
    store.set(setMode('sum'));
    expect(cellView(store.get(), 7, 8).hidden).toBe(false);
  });

  it('a roll keeps the crossing covered and stops when the child moves a guide', () => {
    const store = coverOn(7, 8);
    store.set(reveal());
    store.set({ row: 3, col: 4, rolling: true });
    expect(store.get()).toMatchObject({ rolling: true, revealed: false });
    expect(cellView(store.get(), 3, 4).hidden).toBe(true);
    store.set({ col: 5 });
    expect(store.get().rolling).toBe(false);
    expect(cellView(store.get(), 3, 5).hidden).toBe(true);
  });

  it('a roll stops when leaving or choosing the mode, and only exists in cover mode', () => {
    const store = coverOn(7, 8);
    store.set({ row: 3, col: 4, rolling: true });
    store.set(setMode('cover'));
    expect(store.get().rolling).toBe(false);
    store.set({ row: 2, col: 2, rolling: true });
    store.set(setMode('table'));
    expect(store.get()).toEqual(at(2, 2));
    store.set({ row: 5, col: 5, rolling: true });
    expect(store.get().rolling).toBe(false);
  });

  it('choosing the mode again covers the crossing again; leaving shows the table', () => {
    const store = coverOn(7, 8);
    store.set(reveal());
    store.set(setMode('cover'));
    expect(cellView(store.get(), 7, 8).hidden).toBe(true);
    store.set(setMode('table'));
    expect(store.get()).toEqual(at(7, 8));
    expect(cellView(store.get(), 7, 8).text).toBe('56');
  });
});

describe('swap mode', () => {
  /** Chooses the swap mode on row × col and returns its state. */
  function swapOn(row: number, col: number): State {
    const store = createStore();
    store.set({ row, col });
    store.set(setMode('swap'));
    return store.get();
  }
  /** Cells of the board on each path, as "row×col". */
  function paths(state: State) {
    const found: Record<'a' | 'b' | 'ab', string[]> = { a: [], b: [], ab: [] };
    for (let r = 1; r <= 10; r++) {
      for (let c = 1; c <= 10; c++) {
        const view = cellView(state, r, c);
        if (view.swapPath) found[view.swapPath].push(`${r}×${c}`);
      }
    }
    return found;
  }

  it('shows 4 × 6 as 4 added 6 times and 6 added 4 times, totals read from the table', () => {
    expect(swapView(swapOn(4, 6))).toEqual({
      a: { term: 4, times: 6, terms: [4, 4, 4, 4, 4, 4], total: '24' },
      b: { term: 6, times: 4, terms: [6, 6, 6, 6], total: '24' },
    });
  });

  it('walks along row 4 and down column 6: both end at the crossing 4 × 6', () => {
    expect(paths(swapOn(4, 6))).toEqual({
      a: ['4×1', '4×2', '4×3', '4×4', '4×5'],
      b: ['1×6', '2×6', '3×6'],
      ab: ['4×6'],
    });
  });

  it('the row walk is the same as Sum on the same operation', () => {
    const store = createStore();
    store.set({ row: 4, col: 6 });
    store.set(setMode('sum'));
    while (sumView(store.get())!.canAdd) store.set(addStep(store.get()));
    const visited: string[] = [];
    for (let c = 1; c <= 10; c++) if (cellView(store.get(), 4, c).visited) visited.push(`4×${c}`);
    const swap = paths(swapOn(4, 6));
    expect([...swap.a, ...swap.ab]).toEqual(visited);
  });

  it('6 × 4 walks the other row and column, with the sums exchanged', () => {
    expect(paths(swapOn(6, 4))).toEqual({
      a: ['6×1', '6×2', '6×3'],
      b: ['1×4', '2×4', '3×4', '4×4', '5×4'],
      ab: ['6×4'],
    });
    const one = swapView(swapOn(4, 6))!;
    const other = swapView(swapOn(6, 4))!;
    expect(other.a).toEqual(one.b);
    expect(other.b).toEqual(one.a);
  });

  it('handles the edges: 1 × 10 and 10 × 1', () => {
    expect(paths(swapOn(1, 10))).toEqual({
      a: Array.from({ length: 9 }, (_, i) => `1×${i + 1}`),
      b: [],
      ab: ['1×10'],
    });
    expect(swapView(swapOn(1, 10))).toMatchObject({ a: { terms: Array(10).fill(1), total: '10' }, b: { terms: [10], total: '10' } });
    expect(paths(swapOn(10, 1)).b).toHaveLength(9);
  });

  it('with equal factors there is one sum, along the row', () => {
    const state = swapOn(5, 5);
    expect(swapView(state)).toEqual({ a: { term: 5, times: 5, terms: [5, 5, 5, 5, 5], total: '25' }, b: null });
    expect(paths(state)).toEqual({ a: ['5×1', '5×2', '5×3', '5×4', '5×5'], b: [], ab: [] });
  });

it('never invents a factor: with one guide or none there is nothing to show', () => {
    for (const [row, col] of [[0, 0], [4, 0], [0, 6]]) {
      const state = swapOn(row, col);
      expect(swapView(state)).toBeNull();
      expect(paths(state)).toEqual({ a: [], b: [], ab: [] });
    }
  });

  it('marks nothing outside the swap mode', () => {
    for (const mode of ['table', 'sum', 'cover'] as const) {
      const store = createStore();
      store.set({ row: 4, col: 6 });
      store.set(setMode(mode));
      expect(swapView(store.get())).toBeNull();
      expect(paths(store.get())).toEqual({ a: [], b: [], ab: [] });
    }
  });

  it('follows the guides at once: both sums stay complete', () => {
    const store = createStore();
    store.set({ row: 4, col: 6 });
    store.set(setMode('swap'));
    store.set({ row: 3 });
    expect(swapView(store.get())).toMatchObject({ a: { terms: [3, 3, 3, 3, 3, 3], total: '18' }, b: { terms: [6, 6, 6], total: '18' } });
  });
});

describe('twins mode', () => {
  function twinsOn(row: number, col: number) {
    const store = createStore();
    store.set({ row, col });
    store.set(setMode('twins'));
    store.set(startTwins(store.get(), () => 0));
    return store;
  }
  const marked = (state: State, key: 'selected' | 'twin' | 'tried' | 'diagonal') => {
    const found: string[] = [];
    for (let r = 1; r <= 10; r++) for (let c = 1; c <= 10; c++) if (cellView(state, r, c)[key]) found.push(`${r}×${c}`);
    return found;
  };

  it('keeps an operation with a single twin as the question, guides put away', () => {
    const state = twinsOn(3, 7).get();
    expect(twinsView(state)).toMatchObject({ row: 3, col: 7, text: '21', twinText: '21', shown: false });
    expect(marked(state, 'selected')).toEqual(['3×7']);
    expect(marked(state, 'twin')).toEqual([]);
    expect(marked(state, 'diagonal')).toEqual([]);
    for (let r = 1; r <= 10; r++) expect(cellView(state, r, 7).inCol).toBe(false);
  });

  it('asks another question when the operation has no single twin', () => {
    for (const [row, col] of [[0, 0], [3, 8], [5, 5]]) {
      const view = twinsView(twinsOn(row, col).get())!;
      expect(view.row).not.toBe(view.col);
      expect(`${view.row}×${view.col}`).not.toBe(`${row}×${col}`);
    }
  });

  it('marks each searched cell, never the question, and says nothing is wrong', () => {
    const store = twinsOn(3, 7);
    store.set(tapTwins(store.get(), 2, 2));
    store.set(tapTwins(store.get(), 3, 7));
    store.set(tapTwins(store.get(), 2, 2));
    store.set(tapTwins(store.get(), 7, 3));
    expect(marked(store.get(), 'tried')).toEqual(['2×2', '7×3']);
    expect(twinsView(store.get())!.shown).toBe(false);
  });

  it('"Show" marks the twin and the diagonal, and clears the search', () => {
    const store = twinsOn(3, 7);
    store.set(tapTwins(store.get(), 2, 2));
    store.set(showCuriosity());
    const state = store.get();
    expect(marked(state, 'twin')).toEqual(['7×3']);
    expect(marked(state, 'diagonal')).toEqual(factors10().map((n) => `${n}×${n}`));
    expect(marked(state, 'tried')).toEqual([]);
  });

  it('once shown, any tapped cell shows its twin at once', () => {
    const store = twinsOn(3, 7);
    store.set(showCuriosity());
    store.set(tapTwins(store.get(), 4, 6));
    expect(twinsView(store.get())).toMatchObject({ row: 4, col: 6, text: '24', shown: true });
    expect(marked(store.get(), 'twin')).toEqual(['6×4']);
    store.set(tapTwins(store.get(), 5, 5));
    expect(twinsView(store.get())).toMatchObject({ onDiagonal: true, shown: true });
    expect(marked(store.get(), 'twin')).toEqual([]);
  });

  it('"Another question" starts again with a new product', () => {
    const store = twinsOn(3, 7);
    store.set(showCuriosity());
    store.set(twinQuestion(store.get(), () => 0.5));
    const view = twinsView(store.get())!;
    expect(view.shown).toBe(false);
    expect(view.text).not.toBe('21');
  });

  it('leaves nothing behind in other modes', () => {
    const store = twinsOn(3, 7);
    store.set(tapTwins(store.get(), 2, 2));
    store.set(setMode('table'));
    const state = store.get();
    expect(state).toMatchObject({ row: 3, col: 7, shown: false, tried: [] });
    expect(marked(state, 'tried')).toEqual([]);
    expect(cellView(state, 3, 1).inRow).toBe(true);
  });
});

function factors10(): number[] {
  return Array.from({ length: 10 }, (_, i) => i + 1);
}

describe('diagonal mode', () => {
  function diagonalOn(row: number, col: number) {
    const store = createStore();
    store.set({ row, col });
    store.set(setMode('diagonal'));
    store.set(startDiagonal(store.get(), () => 0));
    return store;
  }
  const cells = (state: State, key: 'square' | 'edge' | 'selected' | 'inRow') => {
    const found: string[] = [];
    for (let r = 1; r <= 10; r++) for (let c = 1; c <= 10; c++) if (cellView(state, r, c)[key]) found.push(`${r}×${c}`);
    return found;
  };

  it('keeps a diagonal operation as the question; otherwise picks one from 2 × 2 to 9 × 9', () => {
    expect(diagonalView(diagonalOn(4, 4).get())).toMatchObject({ row: 4, col: 4, text: '16', shown: false, square: true });
    for (const [row, col] of [[0, 0], [3, 5], [1, 1]]) {
      const { row: n, col: m } = diagonalView(diagonalOn(row, col).get())!;
      expect(n).toBe(m);
      expect(n).toBeGreaterThanOrEqual(2);
      expect(n).toBeLessThanOrEqual(9);
    }
  });

  it('puts the guides away and frames the question; nothing is filled before "Show"', () => {
    const state = diagonalOn(4, 4).get();
    expect(cellView(state, 2, 2).diagonal).toBe(false);
    expect(cells(state, 'inRow')).toEqual([]);
    expect(cells(state, 'selected')).toEqual(['4×4']);
    expect(cells(state, 'square')).toEqual([]);
  });

  it('"Show" fills a 4 by 4 square from 1 × 1', () => {
    const store = diagonalOn(4, 4);
    store.set(showCuriosity());
    expect(cells(store.get(), 'square')).toHaveLength(16);
    // The diagonal is revealed with it, across the whole table.
    for (let n = 1; n <= 10; n++) expect(cellView(store.get(), n, n).diagonal).toBe(true);
    expect(cellView(store.get(), 3, 4).diagonal).toBe(false);
    expect(cellView(store.get(), 4, 4).square).toBe(true);
    expect(cellView(store.get(), 5, 4).square).toBe(false);
  });

  it('"Grow" takes two taps: the L of 2n - 1 cells outlined, then filled, up to 10 × 10', () => {
    const store = diagonalOn(4, 4);
    store.set(showCuriosity());
    store.set(growSquare(store.get()));
    let state = store.get();
    expect(diagonalView(state)).toMatchObject({
      row: 5,
      text: '25',
      edge: { kind: 'grow', inner: '16', cells: 9 },
      canGrow: true,
      canShrink: true,
    });
    expect(cells(state, 'square')).toHaveLength(25);
    expect(cells(state, 'edge')).toEqual(['1×5', '2×5', '3×5', '4×5', '5×1', '5×2', '5×3', '5×4', '5×5']);
    store.set(growSquare(store.get()));
    state = store.get();
    expect(diagonalView(state)).toMatchObject({ row: 5, text: '25', edge: null });
    expect(cells(state, 'edge')).toEqual([]);
    for (let i = 0; i < 9; i++) store.set(growSquare(store.get()));
    // Halfway to 10 × 10 the L is still outlined: one more tap fills it.
    expect(diagonalView(store.get())).toMatchObject({ row: 10, edge: { kind: 'grow' }, canGrow: true });
    store.set(growSquare(store.get()));
    expect(diagonalView(store.get())).toMatchObject({ row: 10, text: '100', edge: null, canGrow: false });
    expect(cells(store.get(), 'edge')).toEqual([]);
    expect(growSquare(store.get())).toEqual({});
  });

  it('"Shrink" is the reverse: the L about to leave outlined, then taken away, down to 1 × 1', () => {
    const store = diagonalOn(3, 3);
    store.set(showCuriosity());
    store.set(shrinkSquare(store.get()));
    expect(diagonalView(store.get())).toMatchObject({
      row: 3,
      text: '9',
      edge: { kind: 'shrink', inner: '4', cells: 5 },
      canShrink: true,
    });
    expect(cells(store.get(), 'edge')).toEqual(['1×3', '2×3', '3×1', '3×2', '3×3']);
    store.set(shrinkSquare(store.get()));
    expect(diagonalView(store.get())).toMatchObject({ row: 2, col: 2, text: '4', edge: null });
    store.set(shrinkSquare(store.get()));
    store.set(shrinkSquare(store.get()));
    expect(diagonalView(store.get())).toMatchObject({ row: 1, col: 1, text: '1', canShrink: false, canGrow: true });
    expect(cells(store.get(), 'square')).toEqual(['1×1']);
    expect(shrinkSquare(store.get())).toEqual({});
    store.set(tapDiagonal(3, 5));
    expect(shrinkSquare(store.get())).toEqual({});
    expect(diagonalView(store.get())).toMatchObject({ canShrink: false, canGrow: false });
  });

  it('halfway through a step, the other button goes back', () => {
    const store = diagonalOn(4, 4);
    store.set(showCuriosity());
    store.set(growSquare(store.get()));
    store.set(shrinkSquare(store.get()));
    expect(diagonalView(store.get())).toMatchObject({ row: 4, col: 4, edge: null });
    store.set(shrinkSquare(store.get()));
    store.set(growSquare(store.get()));
    expect(diagonalView(store.get())).toMatchObject({ row: 4, col: 4, edge: null });
  });

  it('once shown, a tapped cell shows its figure at once: a rectangle off the diagonal', () => {
    const store = diagonalOn(4, 4);
    store.set(showCuriosity());
    store.set(growSquare(store.get()));
    store.set(tapDiagonal(3, 5));
    const state = store.get();
    expect(diagonalView(state)).toMatchObject({ row: 3, col: 5, text: '15', shown: true, square: false, edge: null, canGrow: false });
    expect(cells(state, 'square')).toHaveLength(15);
    expect(cells(state, 'edge')).toEqual([]);
  });

  it('before "Show", a tap changes the question; "Another question" starts again', () => {
    const store = diagonalOn(4, 4);
    store.set(tapDiagonal(6, 6));
    expect(diagonalView(store.get())).toMatchObject({ row: 6, shown: false });
    store.set(showCuriosity());
    store.set(diagonalQuestion(store.get(), () => 0.99));
    const view = diagonalView(store.get())!;
    expect(view.shown).toBe(false);
    expect(view.row).not.toBe(6);
    expect(cells(store.get(), 'square')).toEqual([]);
  });

  it('leaves nothing behind in other modes', () => {
    const store = diagonalOn(4, 4);
    store.set(showCuriosity());
    store.set(growSquare(store.get()));
    store.set(setMode('table'));
    expect(store.get()).toMatchObject({ row: 5, col: 5, shown: false, edge: null });
    expect(cells(store.get(), 'square')).toEqual([]);
  });
});
