import { describe, expect, it, vi } from 'vitest';
import { strings } from './i18n';
import { resultText } from './result';
import { cellView, clampIndex, createStore, initialState, summarize } from './state';

describe('store', () => {
  it('starts with both guides parked', () => {
    expect(createStore().get()).toEqual(initialState);
    expect(initialState).toEqual({ row: 0, col: 0 });
  });

  it('moves each guide independently', () => {
    const store = createStore();
    store.set({ row: 7 });
    expect(store.get()).toEqual({ row: 7, col: 0 });
    store.set({ col: 6 });
    expect(store.get()).toEqual({ row: 7, col: 6 });
    store.set({ col: 3 });
    expect(store.get()).toEqual({ row: 7, col: 3 });
  });

  it('clamps guide indexes to 0..10', () => {
    const store = createStore();
    store.set({ row: 42, col: -3 });
    expect(store.get()).toEqual({ row: 10, col: 0 });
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
    const state = { row: 7, col: 6 };
    expect(cellView(state, 7, 6)).toEqual({ text: '42', inRow: true, inCol: true, selected: true });
    expect(cellView(state, 7, 2)).toMatchObject({ inRow: true, inCol: false, selected: false });
    expect(cellView(state, 3, 6)).toMatchObject({ inRow: false, inCol: true, selected: false });
  });

  it('selects nothing with a single guide', () => {
    const state = { row: 7, col: 0 };
    for (let col = 1; col <= 10; col++) expect(cellView(state, 7, col).selected).toBe(false);
  });
});

describe('summarize and result text', () => {
  const es = strings.es;
  const en = strings.en;

  it('never invents the missing factor', () => {
    expect(summarize({ row: 0, col: 0 })).toEqual({ kind: 'none' });
    expect(summarize({ row: 7, col: 0 })).toEqual({ kind: 'row', row: 7 });
    expect(summarize({ row: 0, col: 6 })).toEqual({ kind: 'col', col: 6 });
  });

  it('describes the crossing in both languages', () => {
    expect(resultText({ row: 7, col: 6 }, es)).toBe('7 × 6 = 42');
    expect(resultText({ row: 7, col: 6 }, en)).toBe('7 × 6 = 42');
    expect(resultText({ row: 7, col: 0 }, es)).toBe('Fila del 7');
    expect(resultText({ row: 0, col: 6 }, en)).toBe('Column 6');
    expect(resultText(initialState, es)).toBe('Tocar una casilla o deslizar una guía');
  });

  it('keeps the "row = groups" convention in accessible labels', () => {
    expect(es.cellLabel(4, 6, '24')).toBe('4 grupos de 6: 24');
    expect(es.cellLabel(1, 6, '6')).toBe('1 grupo de 6: 6');
    expect(en.cellLabel(4, 6, '24')).toBe('4 groups of 6: 24');
    expect(en.cellLabel(1, 6, '6')).toBe('1 group of 6: 6');
  });
});
