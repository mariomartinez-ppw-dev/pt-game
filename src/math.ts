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

/** Factors shown on each axis: 1..TABLE_SIZE. */
export function factors(): number[] {
  return Array.from({ length: TABLE_SIZE }, (_, i) => i + 1);
}
