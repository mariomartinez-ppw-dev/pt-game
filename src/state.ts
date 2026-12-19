import { ALL_ROWS, check, emptyPlaced, isHole, place, takeBack, tilesLeft, type Placed, type Rows } from './build';
import { TABLE_SIZE, pickTwinQuestion, product, repeatedSum, twinQuestions, type Cell } from './math';
import { cellIndex } from './workshop';

/**
 * Modes chosen in the menu, one at a time. The app always starts in 'table':
 * the board with its guides and nothing else. In 'paint' (the workshop) a
 * touch paints, so the guides are put away; the operation is kept for the
 * other modes. What is painted lives in src/workshop.ts, not here. In
 * 'build' the table starts empty and a touch places or takes back a tile,
 * so the guides are put away too.
 */
export type Mode = 'table' | 'sum' | 'cover' | 'build' | 'swap' | 'twins' | 'diagonal' | 'paint';

/** Curiosities where the guides are put away and a tap picks the question's cell. */
export const TAP_MODES: readonly Mode[] = ['twins', 'diagonal'];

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
 * `shown` is for the curiosities built on the model (GDD §4): 'twins' and
 * 'diagonal'. The guides are put away and row × col is the question's cell;
 * "Show" sets `shown`, and from then on a tap asks about that cell, its
 * answer shown at once.
 * `tried` is for 'twins': while searching ("3 × 7 = 21. Is there another
 * 21?"), each tapped cell is kept.
 * `edge` is for 'diagonal': the L of the last step, one tap each way.
 * 'grow': the square has just grown from (n-1) × (n-1) to n × n, and its
 * outer L grows in at once, like a new column in Sum's Squares tab.
 * 'shrink': it has just shrunk from (n+1) × (n+1), and the L that left
 * turns back into numbers. The
 * animation is CSS; the state only says which L it is.
 * `placed` is for 'build' (GDD §3.5): the tile on each cell, 0 for a hole
 * (see src/build.ts). Unlike the rest it is saved: it is the child's work,
 * kept across modes and visits.
 * `picked` is for 'build' too: the stack the child tapped, whose next tile
 * goes where the child taps next. Only while that stack still has tiles.
 * `aim` is for 'build' while a tile is dragged: the hole the magnet points
 * to, marked with the guides and named in the strip ("4 × 6", no product).
 * `buildKind` is the pill of 'build': 'free' (Free, the saved `placed`) or
 * 'row' ("Times table of n"). Choosing the mode starts on 'free'.
 * `buildRow` is n for 'row', null until the child picks one; `rowPlaced`
 * holds its tiles, never saved, and empties whenever n changes. Free stays
 * as it was meanwhile.
 */
export type Edge = 'grow' | 'shrink';

export interface State {
  mode: Mode;
  row: number;
  col: number;
  sum: number | null;
  sumShape: SumShape;
  revealed: boolean;
  rolling: boolean;
  shown: boolean;
  tried: readonly Cell[];
  edge: Edge | null;
  placed: Placed;
  picked: number | null;
  aim: Cell | null;
  buildKind: BuildKind;
  buildRow: number | null;
  rowPlaced: Placed;
}

/** The pill of 'build' (GDD §3.5): Free or "Times table of n". */
export type BuildKind = 'free' | 'row';

const NONE_TRIED: readonly Cell[] = [];
const NO_TILES: Placed = emptyPlaced();

export const initialState: State = {
  mode: 'table',
  row: 0,
  col: 0,
  sum: null,
  sumShape: 'numbers',
  revealed: false,
  rolling: false,
  shown: false,
  tried: NONE_TRIED,
  edge: null,
  placed: emptyPlaced(),
  picked: null,
  aim: null,
  buildKind: 'free',
  buildRow: null,
  rowPlaced: NO_TILES,
};

/** 'build': the tiles on the board, Free's or the times table's. */
export const boardTiles = (state: State): Placed =>
  state.buildKind === 'row' ? state.rowPlaced : state.placed;

const NO_ROWS: Rows = [];
const ROW_SCOPES: Rows[] = [NO_ROWS, ...ALL_ROWS.map((n) => [n])];

/** 'build': the rows with holes: all in Free, only n in the times table (none before n). */
export const holeRows = (state: State): Rows =>
  state.buildKind === 'row' ? ROW_SCOPES[state.buildRow ?? 0] : ALL_ROWS;

/** A patch putting `tiles` on the board in use. */
const withTiles = (state: State, tiles: Placed): Partial<State> =>
  state.buildKind === 'row' ? { rowPlaced: tiles } : { placed: tiles };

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
 * - a product is only revealed in 'cover' mode, for the current crossing;
 * - in 'twins' mode a new question cell clears what was tried.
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
  const asking = TAP_MODES.includes(mode) && row > 0 && col > 0;
  const shown = asking && (patch.shown ?? state.shown);
  let tried = patch.tried ?? state.tried;
  if (guidesMoved && patch.tried === undefined) tried = NONE_TRIED;
  if (mode !== 'twins' || !asking || shown || !tried.length) tried = NONE_TRIED;
  let edge = patch.edge === undefined ? state.edge : patch.edge;
  if (guidesMoved && patch.edge === undefined) edge = null;
  if (mode !== 'diagonal' || !shown || row !== col) edge = null;
  if ((edge === 'grow' && row < 2) || (edge === 'shrink' && row >= TABLE_SIZE)) edge = null;
  const placed = patch.placed ?? state.placed;
  const buildKind: BuildKind = mode === 'build' ? (patch.buildKind ?? state.buildKind) : 'free';
  let buildRow = patch.buildRow === undefined ? state.buildRow : patch.buildRow;
  if (buildKind !== 'row' || buildRow === null || !Number.isInteger(buildRow) || buildRow < 1 || buildRow > TABLE_SIZE) {
    buildRow = null;
  }
  // Another table starts from zero.
  let rowPlaced = buildRow !== state.buildRow ? NO_TILES : (patch.rowPlaced ?? state.rowPlaced);
  if (buildRow === null) rowPlaced = NO_TILES;
  const next = { buildKind, buildRow, rowPlaced, placed } as State;
  const tiles = boardTiles(next);
  const rows = holeRows(next);
  let picked = patch.picked === undefined ? state.picked : patch.picked;
  if (mode !== 'build' || (picked !== null && tilesLeft(tiles, picked, rows) === 0)) picked = null;
  let aim = patch.aim === undefined ? state.aim : patch.aim;
  if (mode !== 'build' || (aim && !isHole(tiles, aim.row, aim.col, rows))) aim = null;
  return {
    mode, row, col, sum, sumShape, revealed, rolling, shown, tried, edge,
    placed, picked, aim, buildKind, buildRow, rowPlaced,
  };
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
        next.rolling === state.rolling &&
        next.shown === state.shown &&
        next.tried === state.tried &&
        next.edge === state.edge &&
        next.placed === state.placed &&
        next.picked === state.picked &&
        next.buildKind === state.buildKind &&
        next.buildRow === state.buildRow &&
        next.rowPlaced === state.rowPlaced &&
        (next.aim === state.aim || (next.aim?.row === state.aim?.row && next.aim?.col === state.aim?.col))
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
  shown: false,
  tried: NONE_TRIED,
  edge: null,
  picked: null,
  aim: null,
  buildKind: 'free',
  buildRow: null,
});
/** 'sum' mode: switches tab; the sum keeps its step. */
export const setSumShape = (sumShape: SumShape): Partial<State> => ({ sumShape });
/** 'cover' mode: shows the hidden product of the crossing. */
export const reveal = (): Partial<State> => ({ revealed: true });
/** 'sum' mode: one step right along the row (adds the row's factor once more). */
export const addStep = (state: State): Partial<State> => ({ sum: (state.sum ?? 0) + 1 });

/** 'twins' mode: a new question, never the current one. */
export function twinQuestion(state: State, random: () => number = Math.random): Partial<State> {
  const current = state.row && state.col ? { row: state.row, col: state.col } : null;
  return { ...pickTwinQuestion(current, random), shown: false, tried: NONE_TRIED };
}

/** 'twins' mode just chosen: the operation is the question if it has a single twin. */
export function startTwins(state: State, random: () => number = Math.random): Partial<State> {
  const asked = twinQuestions().some((cell) => cell.row === state.row && cell.col === state.col);
  return asked ? {} : twinQuestion(state, random);
}

/** Largest square that can still grow (to TABLE_SIZE × TABLE_SIZE). */
const LAST_GROWING = TABLE_SIZE - 1;

/** 'diagonal' mode: a new question on the diagonal, 2 × 2 to 9 × 9, never the current one. */
export function diagonalQuestion(state: State, random: () => number = Math.random): Partial<State> {
  const sizes: number[] = [];
  for (let n = 2; n <= LAST_GROWING; n++) if (!(state.row === n && state.col === n)) sizes.push(n);
  const n = sizes[Math.min(sizes.length - 1, Math.floor(random() * sizes.length))];
  return { row: n, col: n, shown: false, edge: null };
}

/** 'diagonal' mode just chosen: the operation is the question if it is on the diagonal. */
export function startDiagonal(state: State, random: () => number = Math.random): Partial<State> {
  return state.row > 1 && state.row === state.col ? {} : diagonalQuestion(state, random);
}

/** 'diagonal' mode, "+": the square grows by one, adding an L of cells. */
export function growSquare(state: State): Partial<State> {
  const n = state.row;
  if (n !== state.col || n < 1 || n >= TABLE_SIZE) return {};
  return { row: n + 1, col: n + 1, edge: 'grow' };
}

/** 'diagonal' mode, "−": the square shrinks by one, down to 1 × 1, taking an L away. */
export function shrinkSquare(state: State): Partial<State> {
  const n = state.row;
  if (n !== state.col || n <= 1) return {};
  return { row: n - 1, col: n - 1, edge: 'shrink' };
}

/** 'diagonal' mode: a tap makes that cell the question (its figure at once if shown). */
export const tapDiagonal = (row: number, col: number): Partial<State> => ({ row, col, edge: null });

/** 'twins' and 'diagonal': "Show". */
export const showCuriosity = (): Partial<State> => ({ shown: true });

/**
 * 'twins' mode: a tap on a cell. While searching it is marked as tried (the
 * question's cell is already marked); once shown, it becomes the question
 * and its twin appears.
 */
export function tapTwins(state: State, row: number, col: number): Partial<State> {
  if (state.shown) return { row, col };
  const known = (state.row === row && state.col === col) ||
    state.tried.some((cell) => cell.row === row && cell.col === col);
  return known ? {} : { tried: [...state.tried, { row, col }] };
}
export const removeStep = (state: State): Partial<State> => ({ sum: (state.sum ?? 0) - 1 });

/** 'build' mode: a tile of `value` into the hole at row × col (if free and the stack is not empty). */
export const placeTile = (state: State, row: number, col: number, value: number): Partial<State> =>
  withTiles(state, place(boardTiles(state), row, col, value, holeRows(state)));
/** 'build' mode: a tap on a placed tile sends it back to its stack. */
export const takeTile = (state: State, row: number, col: number): Partial<State> =>
  withTiles(state, takeBack(boardTiles(state), row, col));
/** 'build' mode, "Check": the wrong tiles go back to their stacks. */
export const checkTiles = (state: State): Partial<State> => withTiles(state, check(boardTiles(state)));
/** 'build' mode, "Take apart": every tile goes back. */
export const takeApart = (state: State): Partial<State> =>
  boardTiles(state).some(Boolean) ? withTiles(state, emptyPlaced()) : {};
/**
 * 'build' mode, the pill: Free, or the times table. Choosing the times
 * table (also when it is already chosen) asks for n again; Free is kept.
 */
export const setBuildKind = (buildKind: BuildKind): Partial<State> =>
  ({ buildKind, buildRow: null, picked: null });
/** 'build' mode, "Times table of n": n chosen, its row empty. */
export const chooseRow = (n: number): Partial<State> => ({ buildRow: n, rowPlaced: NO_TILES, picked: null });
/** 'build' mode: a tap on a stack picks its next tile; on the picked one, puts it down. */
export const pickStack = (state: State, value: number): Partial<State> =>
  ({ picked: state.picked === value ? null : value });
/**
 * 'build' mode: a tap on a cell. A placed tile goes back to its stack;
 * a hole takes the picked tile, and the hand is empty again. A hole with
 * nothing picked does nothing.
 */
export function tapBuild(state: State, row: number, col: number): Partial<State> {
  if (boardTiles(state)[cellIndex(row, col)]) return takeTile(state, row, col);
  if (state.picked === null) return {};
  return { ...placeTile(state, row, col, state.picked), picked: null };
}

export interface CellView {
  /**
   * Text shown in the cell: the product, or "?" while it is hidden. In
   * 'build', the placed tile's value (right or wrong) or "" for a hole:
   * never the product itself.
   */
  text: string;
  /** 'build' mode: an empty hole, waiting for a tile. */
  hole: boolean;
  /** 'build' mode, times table: a cell out of play (not in row n), empty and not a hole. */
  blank: boolean;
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
  /** 'twins' mode: the question's twin (col × row), once shown and when it is another cell. */
  twin: boolean;
  /** 'twins' mode: tapped while searching. */
  tried: boolean;
  /** 'twins' and 'diagonal' modes: on the diagonal (equal factors), once shown. */
  diagonal: boolean;
  /**
   * 'diagonal' mode: on the L of the last step (`State.edge`): the outer L
   * of the square after growing, or the L just outside it after shrinking.
   */
  edge: boolean;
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
  // Paint and the tap curiosities put the guides away: no row or column is marked.
  const building = state.mode === 'build';
  const guides = state.mode !== 'paint' && !building && !TAP_MODES.includes(state.mode);
  // Build shows what was placed, never the product (GDD §3.5).
  const tile = building ? boardTiles(state)[cellIndex(row, col)] : 0;
  const inPlay = building && holeRows(state).includes(row);
  // While a tile is dragged in 'build', the guides mark the hole it aims at.
  const inRow = guides ? state.row === row : building && state.aim?.row === row;
  const inCol = guides ? state.col === col : building && state.aim?.col === col;
  const asking = TAP_MODES.includes(state.mode) && state.row > 0 && state.col > 0;
  const twins = asking && state.mode === 'twins';
  const shown = twins && state.shown;
  // 'diagonal': the figure from 1 × 1 to the question's cell, once shown.
  const filling =
    asking && state.mode === 'diagonal' && state.shown && row <= state.row && col <= state.col;
  const visited = state.sum !== null && inRow && col >= 1 && col <= state.sum;
  const square =
    filling ||
    (state.sum !== null &&
      state.sumShape === 'squares' &&
      row >= 1 &&
      row <= state.row &&
      col >= 1 &&
      col <= state.sum);
  // In the tap curiosities the question's cell keeps the crossing's frame.
  const selected = (inRow && inCol) || (asking && state.row === row && state.col === col);
  const hidden = state.mode === 'cover' && selected && !state.revealed;
  const swapping = state.mode === 'swap' && state.row > 0 && state.col > 0;
  // With equal factors the swapped sum is the same one: only the row's walk.
  const onA = swapping && inRow && col >= 1 && col <= state.col;
  const onB = swapping && state.row !== state.col && inCol && row >= 1 && row <= state.row;
  const swapPath: SwapPath | null = onA && onB ? 'ab' : onA ? 'a' : onB ? 'b' : null;
  return {
    text: building ? (tile ? String(tile) : '') : hidden ? HIDDEN_TEXT : String(product(row, col)),
    hole: inPlay && !tile,
    blank: building && !inPlay,
    hidden,
    inRow,
    inCol,
    selected,
    visited,
    square,
    swapPath,
    twin: shown && state.row !== state.col && row === state.col && col === state.row,
    tried: twins && state.tried.some((cell) => cell.row === row && cell.col === col),
    diagonal: asking && state.shown && row === col,
    edge:
      asking &&
      state.mode === 'diagonal' &&
      state.shown &&
      state.edge !== null &&
      Math.max(row, col) === state.row + (state.edge === 'shrink' ? 1 : 0),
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
  // Build keeps the operation for the other modes but shows none of it.
  if (state.mode === 'build') return { kind: 'none' };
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

export interface TwinsView {
  row: number;
  col: number;
  /** The question's product, read from the table through cellView. */
  text: string;
  /** The twin's product (col × row), also read through cellView. */
  twinText: string;
  shown: boolean;
  /** Equal factors: the cell is its own twin. */
  onDiagonal: boolean;
}

/** What the 'twins' panel shows, or null outside the mode. */
export function twinsView(state: State): TwinsView | null {
  if (state.mode !== 'twins' || !state.row || !state.col) return null;
  return {
    row: state.row,
    col: state.col,
    text: cellView(state, state.row, state.col).text,
    twinText: cellView(state, state.col, state.row).text,
    shown: state.shown,
    onDiagonal: state.row === state.col,
  };
}

export interface DiagonalView {
  row: number;
  col: number;
  /** The question's product, read through cellView. */
  text: string;
  shown: boolean;
  /** Equal factors: the figure is a square. */
  square: boolean;
  /**
   * The last step: which way, the square's product before and after it,
   * read through cellView, and the cells of its L.
   */
  edge: { kind: Edge; from: string; to: string; cells: number } | null;
  canGrow: boolean;
  canShrink: boolean;
}

/** What the 'diagonal' panel shows, or null outside the mode. */
export function diagonalView(state: State): DiagonalView | null {
  if (state.mode !== 'diagonal' || !state.row || !state.col) return null;
  const n = state.row;
  const square = n === state.col;
  return {
    row: n,
    col: state.col,
    text: cellView(state, n, state.col).text,
    shown: state.shown,
    square,
    edge: !state.edge
      ? null
      : state.edge === 'grow'
        ? { kind: 'grow', from: cellView(state, n - 1, n - 1).text, to: cellView(state, n, n).text, cells: 2 * n - 1 }
        : { kind: 'shrink', from: cellView(state, n + 1, n + 1).text, to: cellView(state, n, n).text, cells: 2 * n + 1 },
    canGrow: square && n < TABLE_SIZE,
    canShrink: square && n > 1,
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
