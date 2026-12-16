import { TABLE_SIZE, product, repeatedSum } from './math';

/**
 * Modes chosen in the menu, one at a time. The app always starts in 'table':
 * the board with its guides and nothing else. In 'paint' (the workshop) a
 * touch paints, so the guides are put away; the operation is kept for the
 * other modes. What is painted lives in src/workshop.ts, not here.
 */
export type Mode = 'table' | 'sum' | 'cover' | 'swap' | 'paint';

/**
 * The two tabs of the sum card: the same walk seen as numbers (3 + 3 + 3)
 * or as squares (columns of 3 squares filling a rectangle on the board).
 */
export type SumShape = 'numbers' | 'squares';

/**
 * Exploration state of the board.
 *
 * `mode` is the menu choice. In 'sum' mode the sum card is open whenever
 * both guides are placed.
 * `row` is the horizontal ruler (first factor, number of groups).
 * `col` is the vertical guide (second factor, size of each group).
 * 0 means the guide is parked in the margin and marks no factor.
 * `sum` is the "view as sum" card: null when closed, otherwise how many
 * times the row's factor has been added so far (0..col). The sum walks the
 * row, like reciting its table: 3 × 4 is 3 + 3 + 3 + 3 (3, 6, 9, 12).
 * `sumShape` is the sum card's tab. It always starts on 'numbers' and is
 * not saved; switching tabs keeps the sum where it is.
 * `revealed` is for 'cover' mode, where the crossing's product stays hidden
 * until revealed. Moving a guide asks a new question, hidden again.
 * `rolling` is for 'cover' mode while the guides jump to a random question.
 * Any guide move that is not part of the roll stops it: the child takes over.
 */
export interface State {
  mode: Mode;
  row: number;
  col: number;
  sum: number | null;
  sumShape: SumShape;
  revealed: boolean;
  rolling: boolean;
}

export const initialState: State = {
  mode: 'table',
  row: 0,
  col: 0,
  sum: null,
  sumShape: 'numbers',
  revealed: false,
  rolling: false,
};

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
 * - moving a guide is a new question: an open sum restarts at zero groups;
 * - the sum only exists in 'sum' mode with both guides placed, within
 *   0..col steps, and it opens at zero as soon as both guides are placed;
 * - a product is only revealed in 'cover' mode, for the current crossing.
 */
export function applyPatch(state: State, patch: Partial<State>): State {
  const mode = patch.mode ?? state.mode;
  const row = patch.row === undefined ? state.row : clampIndex(patch.row);
  const col = patch.col === undefined ? state.col : clampIndex(patch.col);
  let sum = patch.sum === undefined ? state.sum : patch.sum;
  const guidesMoved = row !== state.row || col !== state.col;
  if (guidesMoved && patch.sum === undefined && sum !== null) sum = 0;
  if (sum !== null) {
    sum = row && col ? Math.min(col, Math.max(0, Math.trunc(sum) || 0)) : null;
  }
  if (mode !== 'sum') sum = null;
  else if (sum === null && row && col) sum = 0;
  let revealed = patch.revealed ?? state.revealed;
  if (guidesMoved && patch.revealed === undefined) revealed = false;
  if (mode !== 'cover' || !row || !col) revealed = false;
  const sumShape = mode === 'sum' ? (patch.sumShape ?? state.sumShape) : 'numbers';
  let rolling = patch.rolling ?? state.rolling;
  const guidesTouched = patch.row !== undefined || patch.col !== undefined;
  if (guidesTouched && patch.rolling === undefined) rolling = false;
  if (mode !== 'cover' || !row || !col) rolling = false;
  if (rolling) revealed = false;
  return { mode, row, col, sum, sumShape, revealed, rolling };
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
        next.sumShape === state.sumShape &&
        next.revealed === state.revealed &&
        next.rolling === state.rolling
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

/** Choosing a mode starts it fresh: the sum opens at zero on numbers, the crossing covered. */
export const setMode = (mode: Mode): Partial<State> => ({
  mode,
  sum: null,
  sumShape: 'numbers',
  revealed: false,
  rolling: false,
});
/** 'sum' mode: switches tab; the sum keeps its step. */
export const setSumShape = (sumShape: SumShape): Partial<State> => ({ sumShape });
/** 'cover' mode: shows the hidden product of the crossing. */
export const reveal = (): Partial<State> => ({ revealed: true });
/** 'sum' mode: one step right along the row (adds the row's factor once more). */
export const addStep = (state: State): Partial<State> => ({ sum: (state.sum ?? 0) + 1 });
export const removeStep = (state: State): Partial<State> => ({ sum: (state.sum ?? 0) - 1 });

export interface CellView {
  /** Text shown in the cell: the product, or "?" while it is hidden. */
  text: string;
  /** The product is covered: no layer may show or announce it. */
  hidden: boolean;
  inRow: boolean;
  inCol: boolean;
  selected: boolean;
  /** Reached by the sum so far (cells 1..sum of the ruler's row). */
  visited: boolean;
  /**
   * 'squares' tab: inside the rectangle from 1 × 1 to the sum's current cell.
   * Each such cell stands for one square, not for its product; only the
   * visited cells (the bottom edge) keep their number, the running total.
   */
  square: boolean;
  /**
   * 'swap' mode (GDD §4.1): both walks end at the crossing. Path 'a' goes
   * along the row (row added col times, as in Sum), path 'b' down the column
   * (col added row times); the crossing is on both ('ab').
   */
  swapPath: SwapPath | null;
}

export type SwapPath = 'a' | 'b' | 'ab';

/** What a covered product shows, everywhere. */
export const HIDDEN_TEXT = '?';

/**
 * Single source of truth for what a cell shows. Every layer (board, result
 * strip, ARIA, explanations) must read products through this selector.
 */
export function cellView(state: State, row: number, col: number): CellView {
  // Paint puts the guides away: no row, column or crossing is marked.
  const guides = state.mode !== 'paint';
  const inRow = guides && state.row === row;
  const inCol = guides && state.col === col;
  const visited = state.sum !== null && inRow && col >= 1 && col <= state.sum;
  const square =
    state.sum !== null &&
    state.sumShape === 'squares' &&
    row >= 1 &&
    row <= state.row &&
    col >= 1 &&
    col <= state.sum;
  const selected = inRow && inCol;
  const hidden = state.mode === 'cover' && selected && !state.revealed;
  const swapping = state.mode === 'swap' && state.row > 0 && state.col > 0;
  // With equal factors the swapped sum is the same one: only the row's walk.
  const onA = swapping && inRow && col >= 1 && col <= state.col;
  const onB = swapping && state.row !== state.col && inCol && row >= 1 && row <= state.row;
  const swapPath: SwapPath | null = onA && onB ? 'ab' : onA ? 'a' : onB ? 'b' : null;
  return {
    text: hidden ? HIDDEN_TEXT : String(product(row, col)),
    hidden,
    inRow,
    inCol,
    selected,
    visited,
    square,
    swapPath,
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
  /** The number added each time. */
  term: number;
  /** How many times it is added. */
  times: number;
  terms: number[];
  /** Read from the table through cellView ("0" before any group). */
  total: string;
}

export interface SumView {
  /** Times the term has been added so far, out of `steps`. */
  added: number;
  /** How many times the term is added in all: the column's factor. */
  steps: number;
  /** The number added each time: the row's factor. */
  term: number;
  terms: number[];
  /** Running total, read from the table through cellView ("0" before any group). */
  total: string;
  canAdd: boolean;
  canRemove: boolean;
  /** The card's tab: the same walk as numbers or as squares. */
  shape: SumShape;
}

/** What the sum card shows, or null when it is closed. */
export function sumView(state: State): SumView | null {
  if (state.sum === null || !state.row || !state.col) return null;
  const added = state.sum;
  return {
    added,
    steps: state.col,
    term: state.row,
    terms: repeatedSum(added, state.row).terms,
    total: added ? cellView(state, state.row, added).text : '0',
    canAdd: added < state.col,
    canRemove: added > 0,
    shape: state.sumShape,
  };
}

/** `term` added `times` times, complete; its total read from the crossing. */
function fullLine(state: State, term: number, times: number): SumLine {
  return {
    term,
    times,
    terms: repeatedSum(times, term).terms,
    total: cellView(state, state.row, state.col).text,
  };
}

export interface SwapView {
  /** row added col times, along the row: path 'a'. */
  a: SumLine;
  /** col added row times, down the column: path 'b'; null when both factors are equal. */
  b: SumLine | null;
}

/** What the 'swap' panel shows: both complete sums, or null without a crossing. */
export function swapView(state: State): SwapView | null {
  if (state.mode !== 'swap' || !state.row || !state.col) return null;
  return {
    a: fullLine(state, state.row, state.col),
    b: state.row === state.col ? null : fullLine(state, state.col, state.row),
  };
}
