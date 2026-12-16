import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cellView, createStore, setMode } from './state';

// motion.ts reads the reduced-motion preference from the window.
let reduced = false;
vi.stubGlobal('window', { matchMedia: () => ({ get matches() { return reduced; } }) });

let roll: typeof import('./roll');
beforeAll(async () => {
  roll = await import('./roll');
});

afterEach(() => {
  vi.useRealTimers();
  reduced = false;
});

function coverOn(row: number, col: number) {
  const store = createStore();
  store.set({ row, col });
  store.set(setMode('cover'));
  return store;
}

const total = () => roll.ROLL_DELAYS_MS.reduce((a, b) => a + b, 0);

describe('rollQuestion', () => {
  it('jumps, keeps every crossing covered, and stops on a new covered question', () => {
    vi.useFakeTimers();
    const store = coverOn(7, 8);
    roll.rollQuestion(store);
    expect(store.get().rolling).toBe(true);
    for (const delay of roll.ROLL_DELAYS_MS) {
      const { row, col } = store.get();
      expect(cellView(store.get(), row, col).hidden).toBe(true);
      vi.advanceTimersByTime(delay);
    }
    const end = store.get();
    expect(end.rolling).toBe(false);
    expect([end.row, end.col]).not.toEqual([7, 8]);
    expect(cellView(end, end.row, end.col).hidden).toBe(true);
  });

  it('never asks the previous question again', () => {
    vi.useFakeTimers();
    for (let i = 0; i < 50; i++) {
      const store = coverOn(4, 6);
      roll.rollQuestion(store);
      vi.advanceTimersByTime(total());
      expect([store.get().row, store.get().col]).not.toEqual([4, 6]);
    }
  });

  it('stops where the child moves a guide', () => {
    vi.useFakeTimers();
    const store = coverOn(7, 8);
    roll.rollQuestion(store);
    vi.advanceTimersByTime(100);
    store.set({ row: 2, col: 3 });
    vi.advanceTimersByTime(total());
    expect(store.get()).toMatchObject({ row: 2, col: 3, rolling: false });
  });

  it('goes straight to the question with reduced motion', () => {
    reduced = true;
    const store = coverOn(7, 8);
    roll.rollQuestion(store);
    expect(store.get().rolling).toBe(false);
    expect([store.get().row, store.get().col]).not.toEqual([7, 8]);
  });
});
