import { TABLE_SIZE, product } from './math';

/**
 * Exploration state of the board.
 *
 * `row` is the horizontal ruler (first factor, number of groups).
 * `col` is the vertical guide (second factor, size of each group).
 * 0 means the guide is parked in the margin and marks no factor.
 */
export interface State {
  row: number;
  col: number;
}

export const initialState: State = { row: 0, col: 0 };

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

export function createStore(initial: State = initialState): Store {
  let state = initial;
  const listeners = new Set<Listener>();
  return {
    get: () => state,
    set(patch) {
      const next: State = {
        row: patch.row === undefined ? state.row : clampIndex(patch.row),
        col: patch.col === undefined ? state.col : clampIndex(patch.col),
      };
      if (next.row === state.row && next.col === state.col) return;
      state = next;
      listeners.forEach((listener) => listener(state));
    },
    subscribe(listener) {
      listeners.add(listener);
    },
  };
}

export interface CellView {
  /** Text shown in the cell. Later this is where hidden answers become "?". */
  text: string;
  inRow: boolean;
  inCol: boolean;
  selected: boolean;
}

/**
 * Single source of truth for what a cell shows. Every layer (board, result
 * strip, ARIA, explanations) must read products through this selector.
 */
export function cellView(state: State, row: number, col: number): CellView {
  const inRow = state.row === row;
  const inCol = state.col === col;
  return {
    text: String(product(row, col)),
    inRow,
    inCol,
    selected: inRow && inCol,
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
