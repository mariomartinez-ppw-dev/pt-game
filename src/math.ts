/** Largest factor on each axis of the table. */
export const TABLE_SIZE = 10;

/**
 * Product of two real factors. Always computed from the factors themselves,
 * never from a visual position on the board.
 */
export function product(a: number, b: number): number {
  return a * b;
}

/**
 * Repeated addition: `groups` groups of `size`. The running totals are
 * built by adding, not multiplying, so tests can check they meet the product.
 */
export function repeatedSum(groups: number, size: number): { terms: number[]; totals: number[] } {
  const terms = Array.from({ length: groups }, () => size);
  const totals: number[] = [];
  let total = 0;
  for (const term of terms) totals.push((total += term));
  return { terms, totals };
}

export interface Cell {
  row: number;
  col: number;
}

/**
 * A cell of the table picked at random, never one of `avoid`.
 * `random` returns a number in [0, 1), like Math.random, so tests can fix it.
 */
export function randomCell(avoid: Cell[], random: () => number = Math.random): Cell {
  const free: Cell[] = [];
  for (const row of factors()) {
    for (const col of factors()) {
      if (!avoid.some((cell) => cell.row === row && cell.col === col)) free.push({ row, col });
    }
  }
  return free[Math.min(free.length - 1, Math.floor(random() * free.length))];
}

/**
 * 'twins' curiosity (GDD §4.5): cells whose product appears exactly twice in
 * the table, itself and its twin across the diagonal (3 × 7 and 7 × 3, 21).
 * Asking "is there another 21?" then has a single answer.
 */
export function twinQuestions(): Cell[] {
  const count = new Map<number, number>();
  for (const row of factors()) {
    for (const col of factors()) count.set(product(row, col), (count.get(product(row, col)) ?? 0) + 1);
  }
  const cells: Cell[] = [];
  for (const row of factors()) {
    for (const col of factors()) {
      if (row !== col && count.get(product(row, col)) === 2) cells.push({ row, col });
    }
  }
  return cells;
}

/** A twin question at random, never `avoid` nor its twin (the same question). */
export function pickTwinQuestion(avoid: Cell | null, random: () => number = Math.random): Cell {
  const free = twinQuestions().filter(
    (cell) => !avoid || product(cell.row, cell.col) !== product(avoid.row, avoid.col),
  );
  return free[Math.min(free.length - 1, Math.floor(random() * free.length))];
}

/** Factors shown on each axis: 1..TABLE_SIZE. */
export function factors(): number[] {
  return Array.from({ length: TABLE_SIZE }, (_, i) => i + 1);
}
