import { describe, expect, it } from 'vitest';
import { TABLE_SIZE, extraPairs, factors, pickTwinQuestion, product, randomCell, repeatedSum, twinQuestions } from './math';

describe('product', () => {
  it('matches the multiplication table for all 100 cells', () => {
    for (const a of factors()) {
      for (const b of factors()) {
        expect(product(a, b)).toBe(a * b);
      }
    }
  });

  it('is commutative, including the diagonal', () => {
    for (const a of factors()) {
      for (const b of factors()) {
        expect(product(a, b)).toBe(product(b, a));
      }
      expect(product(a, a)).toBe(a ** 2);
    }
  });

  it('knows a few landmark products', () => {
    expect(product(1, 1)).toBe(1);
    expect(product(7, 6)).toBe(42);
    expect(product(7, 8)).toBe(56);
    expect(product(10, 10)).toBe(100);
  });
});

describe('factors', () => {
  it('lists 1..TABLE_SIZE in order', () => {
    expect(factors()).toEqual(Array.from({ length: TABLE_SIZE }, (_, i) => i + 1));
    expect(TABLE_SIZE).toBe(10);
  });
});

describe('repeatedSum', () => {
  it('adds up to the product for every cell of the table', () => {
    for (const a of factors()) {
      for (const b of factors()) {
        const { terms, totals } = repeatedSum(a, b);
        expect(terms).toHaveLength(a);
        expect(terms.every((term) => term === b)).toBe(true);
        expect(totals.at(-1)).toBe(product(a, b));
      }
    }
  });

  it('gives the running totals of the column', () => {
    expect(repeatedSum(4, 6).totals).toEqual([6, 12, 18, 24]);
    expect(repeatedSum(0, 6)).toEqual({ terms: [], totals: [] });
  });
});

describe('randomCell', () => {
  it('reaches the first and the last cell of the table', () => {
    expect(randomCell([], () => 0)).toEqual({ row: 1, col: 1 });
    expect(randomCell([], () => 0.999999)).toEqual({ row: TABLE_SIZE, col: TABLE_SIZE });
  });

  it('never picks a cell to avoid', () => {
    const avoid = [{ row: 1, col: 1 }, { row: 7, col: 8 }];
    for (let i = 0; i < 98; i++) {
      const cell = randomCell(avoid, () => i / 98);
      expect(avoid).not.toContainEqual(cell);
    }
    expect(randomCell(avoid, () => 0)).toEqual({ row: 1, col: 2 });
  });
});

describe('twin questions', () => {
  const count = (n: number) =>
    factors().flatMap((r) => factors().filter((c) => product(r, c) === n)).length;

  it('are off the diagonal, in pairs, with a product that appears exactly twice', () => {
    const cells = twinQuestions();
    expect(cells.length).toBeGreaterThan(10);
    for (const { row, col } of cells) {
      expect(row).not.toBe(col);
      expect(count(product(row, col))).toBe(2);
      expect(cells).toContainEqual({ row: col, col: row });
    }
    expect(cells).toContainEqual({ row: 3, col: 7 });
    expect(cells).not.toContainEqual({ row: 3, col: 8 }); // 24 appears four times
  });

  it('never picks the current question nor its twin', () => {
    for (const random of [0, 0.3, 0.6, 0.999]) {
      const cell = pickTwinQuestion({ row: 3, col: 7 }, () => random);
      expect(product(cell.row, cell.col)).not.toBe(21);
    }
  });
});

describe('extraPairs', () => {
  it('picks twin pairs above the diagonal, each product once and never the question\'s', () => {
    for (const random of [0, 0.3, 0.7, 0.999]) {
      const pairs = extraPairs({ row: 7, col: 3 }, 3, () => random);
      expect(pairs).toHaveLength(3);
      const products = pairs.map(({ row, col }) => product(row, col));
      expect(new Set(products).size).toBe(3);
      expect(products).not.toContain(21);
      for (const { row, col } of pairs) {
        expect(row).toBeLessThan(col);
        expect(twinQuestions()).toContainEqual({ row, col });
      }
    }
  });
});
