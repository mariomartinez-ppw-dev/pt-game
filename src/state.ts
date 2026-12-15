import { TABLE_SIZE, product, repeatedSum } from './math';

/**
 * Exploration state of the board.
 *
 * `row` is the horizontal ruler (first factor, number of groups).
 * `col` is the vertical guide (second factor, size of each group).
 * 0 means the guide is parked in the margin and marks no factor.
 * `sum` is the "view as sum" card: null when closed, otherwise how many
 * groups have been added so far (0..row).
 */
export interface State {
  row: number;
  col: number;
  sum: number | null;
}

export const initialState: State = { row: 0, col: 0, sum: null };

type Listener = (state: State) => void;

export interface Store {
  get(): State;
  set(patch: Partial<State>): void;
  subscribe(listener: Listener): void;
}

/** Keeps a guide index inside 0..TABLE_SIZE. */
export function clampIndex(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(TABLE_SIZE, Math.max(0, Math.trunc(value)));
}

/**
 * Applies a patch and enforces the invariants:
 * - moving a guide restarts an open sum at zero groups;
 * - the sum only exists with both guides placed, within 0..row groups.
 */
export function applyPatch(state: State, patch: Partial<State>): State {
  const row = patch.row === undefined ? state.row : clampIndex(patch.row);
  const col = patch.col === undefined ? state.col : clampIndex(patch.col);
  let sum = patch.sum === undefined ? state.sum : patch.sum;
  const guidesMoved = row !== state.row || col !== state.col;
  if (guidesMoved && patch.sum === undefined && sum !== null) sum = 0;
  if (sum !== null) {
    sum = row && col ? Math.min(row, Math.max(0, Math.trunc(sum) || 0)) : null;
  }
  return { row, col, sum };
}

export function createStore(initial: State = initialState): Store {
  let state = initial;
  const listeners = new Set<Listener>();
  return {
    get: () => state,
    set(patch) {
      const next = applyPatch(state, patch);
      if (next.row === state.row && next.col === state.col && next.sum === state.sum) return;
      state = next;
      listeners.forEach((listener) => listener(state));
    },
    subscribe(listener) {
      listeners.add(listener);
    },
  };
}

// --- Sum card actions (patches for store.set) ---

export const openSum = (): Partial<State> => ({ sum: 0 });
export const closeSum = (): Partial<State> => ({ sum: null });
export const addGroup = (state: State): Partial<State> => ({ sum: (state.sum ?? 0) + 1 });
export const removeGroup = (state: State): Partial<State> => ({ sum: (state.sum ?? 0) - 1 });
/** 4 × 6 becomes 6 × 4, and the sum starts again from zero groups. */
export const swapFactors = (state: State): Partial<State> => ({
  row: state.col,
  col: state.row,
  sum: state.sum === null ? null : 0,
});

export interface CellView {
  /** Text shown in the cell. Later this is where hidden answers become "?". */
  text: string;
  inRow: boolean;
  inCol: boolean;
  selected: boolean;
  /** Reached by the sum so far (cells 1..sum of the guide's column). */
  visited: boolean;
  /** The last group added. */
  current: boolean;
}

/**
 * Single source of truth for what a cell shows. Every layer (board, result
 * strip, ARIA, explanations) must read products through this selector.
 */
export function cellView(state: State, row: number, col: number): CellView {
  const inRow = state.row === row;
  const inCol = state.col === col;
  const visited = state.sum !== null && inCol && row >= 1 && row <= state.sum;
  return {
    text: String(product(row, col)),
    inRow,
    inCol,
    selected: inRow && inCol,
    visited,
    current: visited && row === state.sum,
  };
}

export type Summary =
  | { kind: 'none' }
  | { kind: 'row'; row: number }
  | { kind: 'col'; col: number }
  | { kind: 'product'; row: number; col: number; text: string };

/** What the result strip should describe. Never invents a missing factor. */
export function summarize(state: State): Summary {
  const { row, col } = state;
  if (row && col) return { kind: 'product', row, col, text: cellView(state, row, col).text };
  if (row) return { kind: 'row', row };
  if (col) return { kind: 'col', col };
  return { kind: 'none' };
}

export interface SumView {
  /** Groups added so far, out of `groups`. */
  added: number;
  groups: number;
  size: number;
  terms: number[];
  /** Running total, read from the table through cellView ("0" before any group). */
  total: string;
  canAdd: boolean;
  canRemove: boolean;
  canSwap: boolean;
}

/** What the sum card shows, or null when it is closed. */
export function sumView(state: State): SumView | null {
  if (state.sum === null || !state.row || !state.col) return null;
  const added = state.sum;
  return {
    added,
    groups: state.row,
    size: state.col,
    terms: repeatedSum(added, state.col).terms,
    total: added ? cellView(state, added, state.col).text : '0',
    canAdd: added < state.row,
    canRemove: added > 0,
    canSwap: state.row !== state.col,
  };
}
