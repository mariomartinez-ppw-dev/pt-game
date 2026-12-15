import { describe, expect, it } from 'vitest';
import { TABLE_SIZE, factors, product } from './math';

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
