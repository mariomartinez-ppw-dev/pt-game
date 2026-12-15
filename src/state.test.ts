import { describe, expect, it, vi } from 'vitest';
import { strings } from './i18n';
import { resultText } from './result';
import {
  addGroup,
  cellView,
  clampIndex,
  closeSum,
  createStore,
  initialState,
  removeGroup,
  setMode,
  summarize,
  sumView,
  swapFactors,
  type State,
} from './state';

/** A state; the mode defaults to 'sum' when the sum is open, else 'table'. */
const at = (
  row: number,
  col: number,
  sum: number | null = null,
  compare = false,
  mode: State['mode'] = sum === null ? 'table' : 'sum',
): State => ({ mode, row, col, sum, compare });

describe('store', () => {
  it('starts in the plain table: guides parked, sum closed', () => {
    expect(createStore().get()).toEqual(initialState);
    expect(initialState).toEqual(at(0, 0, null, false, 'table'));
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

  it('marks the column cells reached by the sum, and the last one as current', () => {
    const state = at(4, 6, 2);
    expect(cellView(state, 1, 6)).toMatchObject({ visited: true, current: false });
    expect(cellView(state, 2, 6)).toMatchObject({ visited: true, current: true });
    expect(cellView(state, 3, 6)).toMatchObject({ visited: false, current: false });
    expect(cellView(state, 2, 5).visited).toBe(false);
    expect(cellView(at(4, 6, 0), 1, 6).visited).toBe(false);
    expect(cellView(at(4, 6), 1, 6).visited).toBe(false);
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
    expect(store.get()).toEqual(at(0, 0, null, false, 'sum'));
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
    store.set(addGroup(store.get()));
    store.set(setMode('table'));
    expect(store.get()).toEqual(at(4, 6));
  });

  it('choosing the sum mode again starts it fresh', () => {
    const store = createStore();
    store.set({ row: 4, col: 6 });
    store.set(setMode('sum'));
    store.set(swapFactors(store.get()));
    store.set(setMode('sum'));
    expect(store.get()).toEqual(at(6, 4, 0));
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
  const add = (store: ReturnType<typeof createStore>) => store.set(addGroup(store.get()));
  const remove = (store: ReturnType<typeof createStore>) => store.set(removeGroup(store.get()));

  it('opens at zero groups', () => {
    const view = sumView(sumOn(4, 6).get());
    expect(view).toMatchObject({ added: 0, groups: 4, size: 6, terms: [], total: '0', canAdd: true, canRemove: false });
  });

  it('builds 4 × 6 as 6 + 6 + 6 + 6, one group at a time, then stops', () => {
    const store = sumOn(4, 6);
    const totals: string[] = [];
    for (let i = 0; i < 6; i++) {
      add(store);
      totals.push(sumView(store.get())!.total);
    }
    expect(totals).toEqual(['6', '12', '18', '24', '24', '24']);
    expect(sumView(store.get())).toMatchObject({ added: 4, terms: [6, 6, 6, 6], canAdd: false, canRemove: true });
  });

  it('walks back down to zero and no further', () => {
    const store = sumOn(4, 6);
    for (let i = 0; i < 4; i++) add(store);
    const totals: string[] = [];
    for (let i = 0; i < 5; i++) {
      remove(store);
      totals.push(sumView(store.get())!.total);
    }
    expect(totals).toEqual(['18', '12', '6', '0', '0']);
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

  it('swaps 4 × 6 into a complete 6 × 4, keeping 4 × 6 as a reference', () => {
    const store = sumOn(4, 6);
    add(store);
    store.set(swapFactors(store.get()));
    expect(store.get()).toEqual(at(6, 4, 6, true));
    expect(sumView(store.get())).toMatchObject({
      added: 6,
      terms: [4, 4, 4, 4, 4, 4],
      total: '24',
      canAdd: false,
      reference: { groups: 4, size: 6, terms: [6, 6, 6, 6], total: '24' },
    });
  });

  it('swapping back returns to the complete original, with the swapped sum as reference', () => {
    const store = sumOn(4, 6);
    store.set(swapFactors(store.get()));
    store.set(swapFactors(store.get()));
    expect(store.get()).toEqual(at(4, 6, 4, true));
    expect(sumView(store.get())).toMatchObject({
      terms: [6, 6, 6, 6],
      total: '24',
      reference: { terms: [4, 4, 4, 4, 4, 4], total: '24' },
    });
  });

  it('keeps the reference while taking the current sum apart', () => {
    const store = sumOn(4, 6);
    store.set(swapFactors(store.get()));
    remove(store);
    remove(store);
    expect(sumView(store.get())).toMatchObject({ added: 4, total: '16', reference: { total: '24' } });
  });

  it('drops the comparison when a guide moves or the card closes', () => {
    const store = sumOn(4, 6);
    store.set(swapFactors(store.get()));
    store.set({ row: 3 });
    expect(store.get()).toEqual(at(3, 4, 0));
    expect(sumView(store.get())!.reference).toBeNull();

    store.set(swapFactors(store.get()));
    store.set(closeSum());
    expect(store.get()).toEqual(at(4, 3));
    store.set(setMode('sum'));
    expect(sumView(store.get())!.reference).toBeNull();
  });

  it('does not open the card when swapping with it closed', () => {
    const store = createStore();
    store.set({ row: 4, col: 6 });
    store.set(swapFactors(store.get()));
    expect(store.get()).toEqual(at(6, 4));
  });

  it('cannot swap equal factors', () => {
    expect(sumView(sumOn(5, 5).get())!.canSwap).toBe(false);
  });

  it('"Close" returns to the table mode without losing the selection', () => {
    const store = sumOn(4, 6);
    add(store);
    store.set(closeSum());
    expect(store.get()).toEqual(at(4, 6, null, false, 'table'));
    expect(sumView(store.get())).toBeNull();
  });
});
