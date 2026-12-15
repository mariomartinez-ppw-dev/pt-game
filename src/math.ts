/** Largest factor on each axis of the table. */
export const TABLE_SIZE = 10;

/**
 * Product of two real factors. Always computed from the factors themselves,
 * never from a visual position on the board.
 */
export function product(a: number, b: number): number {
  return a * b;
}

/** Factors shown on each axis: 1..TABLE_SIZE. */
export function factors(): number[] {
  return Array.from({ length: TABLE_SIZE }, (_, i) => i + 1);
}
