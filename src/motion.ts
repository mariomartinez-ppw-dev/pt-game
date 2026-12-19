const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export const prefersReducedMotion = (): boolean => reducedMotion.matches;

/** How long a guide takes to glide to its next cell during a random roll. */
export const GLIDE_MS = 140;

/**
 * Slides an element that has just jumped by (dx, dy) pixels from where it
 * was back into its new place, so the jump reads as a smooth move.
 */
export function glideFrom(el: HTMLElement, dx: number, dy: number): void {
  if (reducedMotion.matches || (!dx && !dy)) return;
  el.animate(
    [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
    { duration: GLIDE_MS, easing: 'ease-in-out' },
  );
}

/** Build (GDD §3.5): how long the two strokes take to go round a cell. */
export const TRACE_MS = 320;
/** Build, "Times table of n": the same strokes round the whole row, once checked. */
export const ROW_TRACE_MS = 800;

/**
 * Build: `trace` is an overlay over `cells` (one cell when a tile is placed,
 * the whole row when the times table of n is checked and complete) holding
 * its four edges (`data-side`). Two strokes leave the top-left corner, one
 * along the top and on down the right, the other down the left and on along
 * the bottom, at the same speed, and meet at the opposite corner; then the
 * cells settle with a little jump and the strokes fade, leaving the table as
 * it was. Placing is the same for a right tile and a wrong one. `done`
 * removes the overlay. Nothing moves with reduced motion.
 */
export function traceCells(
  cells: readonly HTMLElement[],
  trace: HTMLElement,
  duration: number,
  done: () => void,
): void {
  if (reducedMotion.matches) {
    done();
    return;
  }
  const { width, height } = trace.getBoundingClientRect();
  // Each stroke goes the same way, width plus height, so they meet at once.
  const share = (length: number) => (width + height ? (duration * length) / (width + height) : duration / 2);
  for (const edge of trace.querySelectorAll<HTMLElement>('[data-side]')) {
    const side = edge.dataset.side;
    const across = side === 'top' || side === 'bottom';
    // Top and left leave the corner first; right and bottom finish the way.
    const second = side === 'right' || side === 'bottom';
    const first = side === 'right' ? share(width) : side === 'bottom' ? share(height) : 0;
    edge.animate([{ transform: across ? 'scaleX(0)' : 'scaleY(0)' }, { transform: 'none' }], {
      duration: share(across ? width : height),
      delay: first,
      easing: second ? 'ease-out' : 'ease-in',
      fill: 'backwards',
    });
  }
  // A row settles from left to right, the way it is read.
  cells.forEach((cell, i) =>
    cell.animate([{ transform: 'scale(1.15)' }, { transform: 'none' }], {
      duration: 160,
      delay: duration + i * 30,
      easing: 'ease-out',
    }),
  );
  const settled = duration + (cells.length - 1) * 30;
  trace
    .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, delay: settled + 120, fill: 'forwards' })
    .finished.then(done, done);
}

/**
 * A short fade for content that changes in response to a tap, such as a tab
 * switch. Never plays on its own, and not at all with reduced motion.
 */
export function fadeIn(el: HTMLElement): void {
  if (reducedMotion.matches) return;
  el.animate(
    [
      { opacity: 0, transform: 'translateY(0.2rem)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 200, easing: 'ease-out' },
  );
}
