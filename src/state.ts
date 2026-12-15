import { TABLE_SIZE, product, repeatedSum } from './math';

/**
 * Modes chosen in the menu, one at a time. The app always starts in 'table':
 * the board with its guides and nothing else.
 */
export type Mode = 'table' | 'sum';

export const MODES: readonly Mode[] = ['table', 'sum'];

/**
 * Exploration state of the board.
 *
 * `mode` is the menu choice. In 'sum' mode the sum card is open whenever
 * both guides are placed.
 * `row` is the horizontal ruler (first factor, number of groups).
 * `col` is the vertical guide (second factor, size of each group).
 * 0 means the guide is parked in the margin and marks no factor.
 * `sum` is the "view as sum" card: null when closed, otherwise how many
 * groups have been added so far (0..row).
 * `compare` is true after "swap": the card also shows the sum of the
 * swapped operation (col × row) as a reference.
 */
export interface State {
  mode: Mode;
  row: number;
  col: number;
  sum: number | null;
  compare: boolean;
}

export const initialState: State = { mode: 'table', row: 0, col: 0, sum: null, compare: false };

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
 * - moving a guide is a new question: an open sum restarts at zero groups
 *   and the comparison is dropped (swap sets both explicitly);
 * - the sum only exists in 'sum' mode with both guides placed, within
 *   0..row groups, and it opens at zero as soon as both guides are placed;
 * - there is nothing to compare while the card is closed.
 */
export function applyPatch(state: State, patch: Partial<State>): State {
  const mode = patch.mode ?? state.mode;
  const row = patch.row === undefined ? state.row : clampIndex(patch.row);
  const col = patch.col === undefined ? state.col : clampIndex(patch.col);
  let sum = patch.sum === undefined ? state.sum : patch.sum;
  const guidesMoved = row !== state.row || col !== state.col;
  let compare = patch.compare === undefined ? state.compare : patch.compare;
  if (guidesMoved && patch.sum === undefined && sum !== null) sum = 0;
  if (guidesMoved && patch.compare === undefined) compare = false;
  if (sum !== null) {
    sum = row && col ? Math.min(row, Math.max(0, Math.trunc(sum) || 0)) : null;
  }
  if (mode !== 'sum') sum = null;
  else if (sum === null && row && col) sum = 0;
  if (sum === null) compare = false;
  return { mode, row, col, sum, compare };
}

export function createStore(initial: State = initialState): Store {
  let state = initial;
  const listeners = new Set<Listener>();
  return {
    get: () => state,
    set(patch) {
      const next = applyPatch(state, patch);
      if (
        next.mode === state.mode &&
        next.row === state.row &&
        next.col === state.col &&
        next.sum === state.sum &&
        next.compare === state.compare
      ) return;
      state = next;
      listeners.forEach((listener) => listener(state));
    },
    subscribe(listener) {
      listeners.add(listener);
    },
  };
}

// --- Actions (patches for store.set) ---

/** Choosing a mode starts it fresh: the sum opens at zero, with no comparison. */
export const setMode = (mode: Mode): Partial<State> => ({ mode, sum: null, compare: false });
/** "Close" on the sum card leaves the mode and returns to the plain table. */
export const closeSum = (): Partial<State> => ({ mode: 'table' });
export const addGroup = (state: State): Partial<State> => ({ sum: (state.sum ?? 0) + 1 });
export const removeGroup = (state: State): Partial<State> => ({ sum: (state.sum ?? 0) - 1 });
/**
 * 4 × 6 becomes 6 × 4. Swapping asks "why is it the same?", so the new sum
 * appears complete, next to the previous one as a reference.
 */
export const swapFactors = (state: State): Partial<State> => ({
  row: state.col,
  col: state.row,
  sum: state.sum === null ? null : state.col,
  compare: state.sum !== null,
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

export interface SumLine {
  groups: number;
  size: number;
  terms: number[];
  /** Read from the table through cellView ("0" before any group). */
  total: string;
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
  /** After a swap: the complete sum of the swapped operation (col × row). */
  reference: SumLine | null;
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
    reference: state.compare
      ? {
          groups: state.col,
          size: state.row,
          terms: repeatedSum(state.col, state.row).terms,
          total: cellView(state, state.col, state.row).text,
        }
      : null,
  };
}
