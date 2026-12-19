import { TABLE_SIZE, factors, product, type Cell } from './math';
import { CELL_COUNT, cellIndex } from './workshop';

/**
 * Build mode (GDD §3.5): the table starts empty and the child rebuilds it
 * with tiles. A tile carries a value, not a place: a 24 fits any hole whose
 * product is 24 (3 × 8, 4 × 6, 6 × 4 or 8 × 3).
 *
 * What is placed is one value per data cell, row by row (as in a drawing):
 * 0 is an empty hole, anything else is the value of the tile put there,
 * right or wrong. Nothing tells the child whether it is right until "Check".
 */
export type Placed = readonly number[];

export const emptyPlaced = (): Placed => Array.from({ length: CELL_COUNT }, () => 0);

/**
 * The rows whose cells are holes: every row in Free, only row n in
 * "Times table of n" (none until n is chosen). The other cells are blank:
 * no hole and no tile, so column n gives no answers away (GDD §3.5).
 */
export type Rows = readonly number[];

export const ALL_ROWS: Rows = factors();

/**
 * How many tiles of each value the tray holds: one per hole with that
 * product. With every row, 42 distinct values, none with more than 4
 * tiles; with one row, its 10 values, one tile each.
 */
export function tileCounts(rows: Rows = ALL_ROWS): ReadonlyMap<number, number> {
  const counts = new Map<number, number>();
  for (const row of rows) {
    for (const col of factors()) {
      const value = product(row, col);
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
  }
  return counts;
}

const ALL_COUNTS = tileCounts();
const countsOf = (rows: Rows) => (rows === ALL_ROWS ? ALL_COUNTS : tileCounts(rows));

/** Tiles of `value` already on the board. */
const placedOf = (placed: Placed, value: number): number =>
  placed.reduce((n, tile) => n + (tile === value ? 1 : 0), 0);

/** Tiles of `value` still in the tray (0 for a value that has no tiles). */
export const tilesLeft = (placed: Placed, value: number, rows: Rows = ALL_ROWS): number =>
  Math.max(0, (countsOf(rows).get(value) ?? 0) - placedOf(placed, value));

export interface Stack {
  value: number;
  /** Tiles of this value in all: how many cells have it as their product. */
  total: number;
  /** Still in the tray; an empty stack leaves its outline in place. */
  left: number;
}

/** The tray: one stack per value, smallest first. Stacks never move, even when empty. */
export function stacks(placed: Placed, rows: Rows = ALL_ROWS): Stack[] {
  return [...countsOf(rows).entries()]
    .sort(([a], [b]) => a - b)
    .map(([value, total]) => ({ value, total, left: tilesLeft(placed, value, rows) }));
}

/** A cell of `rows` with no tile yet. */
export const isHole = (placed: Placed, row: number, col: number, rows: Rows = ALL_ROWS): boolean =>
  inTable(row, col) && rows.includes(row) && placed[cellIndex(row, col)] === 0;

/**
 * Puts a tile of `value` in the hole at row × col. Nothing changes if the
 * hole is taken, the cell is not a hole of `rows` or the stack is empty.
 * Any value fits any hole: checking comes later, and only when asked.
 */
export function place(
  placed: Placed, row: number, col: number, value: number, rows: Rows = ALL_ROWS,
): Placed {
  if (!isHole(placed, row, col, rows) || tilesLeft(placed, value, rows) === 0) return placed;
  const next = [...placed];
  next[cellIndex(row, col)] = value;
  return next;
}

/** Takes the tile at row × col back to its stack. */
export function takeBack(placed: Placed, row: number, col: number): Placed {
  const index = cellIndex(row, col);
  if (!inTable(row, col) || placed[index] === 0) return placed;
  const next = [...placed];
  next[index] = 0;
  return next;
}

/** Placed tiles whose value is not the cell's product: the ones "Check" drops. */
export function wrongTiles(placed: Placed): Cell[] {
  const wrong: Cell[] = [];
  for (const row of factors()) {
    for (const col of factors()) {
      const tile = placed[cellIndex(row, col)];
      if (tile !== 0 && tile !== product(row, col)) wrong.push({ row, col });
    }
  }
  return wrong;
}

/** "Check": the wrong tiles go back to their stacks; the right ones stay. */
export function check(placed: Placed): Placed {
  const wrong = wrongTiles(placed);
  if (!wrong.length) return placed;
  const next = [...placed];
  for (const { row, col } of wrong) next[cellIndex(row, col)] = 0;
  return next;
}

const inTable = (row: number, col: number): boolean =>
  Number.isInteger(row) && Number.isInteger(col) && row >= 1 && col >= 1 &&
  row <= TABLE_SIZE && col <= TABLE_SIZE;

// --- Saving: a single Free construction (GDD §3.5), never a gallery ---

const VERSION = 1;

export function serializeBuild(placed: Placed): string {
  return JSON.stringify({ v: VERSION, placed });
}

/**
 * Reads what `serializeBuild` wrote. A damaged or unknown save starts an
 * empty table; a value without tiles, or more tiles of a value than exist,
 * leaves those holes empty.
 */
export function deserializeBuild(raw: string | null): Placed {
  if (!raw) return emptyPlaced();
  try {
    const parsed = JSON.parse(raw) as { v?: unknown; placed?: unknown };
    if (parsed.v !== VERSION || !Array.isArray(parsed.placed) || parsed.placed.length !== CELL_COUNT) {
      return emptyPlaced();
    }
    let placed = emptyPlaced();
    parsed.placed.forEach((tile: unknown, index) => {
      if (typeof tile !== 'number' || tile === 0) return;
      const row = Math.floor(index / TABLE_SIZE) + 1;
      const col = (index % TABLE_SIZE) + 1;
      placed = place(placed, row, col, tile);
    });
    return placed;
  } catch {
    return emptyPlaced();
  }
}

/** How far outside the table (in cells) a dragged tile still feels the magnet. */
export const MAGNET_REACH = 0.5;

/**
 * The magnet (GDD §3.5): the free hole nearest to a dragged tile, whose
 * center is at (row, col) in cell units (cell r × c is centered on r, c).
 * Any free hole, never only the right one: the magnet helps to aim, not to
 * answer. Null when the tile is away from the table or no hole is free.
 */
export function nearestHole(
  placed: Placed, row: number, col: number, rows: Rows = ALL_ROWS,
): Cell | null {
  const low = 0.5 - MAGNET_REACH;
  const high = TABLE_SIZE + 0.5 + MAGNET_REACH;
  if (!(row >= low && row <= high && col >= low && col <= high)) return null;
  let best: Cell | null = null;
  let bestDistance = Infinity;
  for (const r of rows) {
    for (const c of factors()) {
      if (placed[cellIndex(r, c)] !== 0) continue;
      const distance = (r - row) ** 2 + (c - col) ** 2;
      if (distance < bestDistance) {
        best = { row: r, col: c };
        bestDistance = distance;
      }
    }
  }
  return best;
}
