import { randomCell } from './math';
import { prefersReducedMotion } from './motion';
import type { Store } from './state';

/**
 * Pauses between jumps: quick at first, slowing down like a wheel coming to
 * rest. Each one is longer than a glide (GLIDE_MS), so every move finishes
 * before the next. About one second in all: the child waits a moment, not long.
 */
export const ROLL_DELAYS_MS = [150, 165, 185, 210, 245, 290];

let timer: ReturnType<typeof setTimeout> | undefined;

/**
 * 'cover' mode: the guides jump irregularly across the table and stop on a
 * random covered question, never the one asked before. Only answers a tap.
 * Each jump is a real guide position, drawn by the board as a short glide,
 * so the moving crossing stays covered and nothing can leak a product. Moving a guide or leaving the mode stops it
 * (see `rolling` in the state); tapping again starts a new roll.
 * With reduced motion the guides go straight to the question.
 */
export function rollQuestion(store: Store): void {
  clearTimeout(timer);
  const { row, col } = store.get();
  const asked = row && col ? [{ row, col }] : [];
  const delays = prefersReducedMotion() ? [] : ROLL_DELAYS_MS;

  const jump = (step: number): void => {
    const state = store.get();
    if (step > 0 && !state.rolling) return; // the child took over
    const last = step === delays.length;
    const here = state.row && state.col ? [{ row: state.row, col: state.col }] : [];
    store.set({ ...randomCell(last ? [...asked, ...here] : here), rolling: !last });
    if (!last) timer = setTimeout(() => jump(step + 1), delays[step]);
  };
  jump(0);
}
