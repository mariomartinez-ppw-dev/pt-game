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

/**
 * Build: a tile has just been placed in `cell`, and `trace` is an overlay
 * the size of the cell holding its four edges (`data-side`). Two strokes
 * leave the top-left corner, one along the top and one down the left, and
 * meet at the opposite corner; then the tile settles and the strokes fade,
 * leaving the cell as in the plain table. The same for a right tile and a
 * wrong one. `done` removes the overlay. Nothing moves with reduced motion.
 */
export function traceCell(cell: HTMLElement, trace: HTMLElement, done: () => void): void {
  if (reducedMotion.matches) {
    done();
    return;
  }
  const half = TRACE_MS / 2;
  for (const edge of trace.querySelectorAll<HTMLElement>('[data-side]')) {
    const side = edge.dataset.side;
    const across = side === 'top' || side === 'bottom';
    // Top and left leave the corner first; right and bottom finish the way.
    const second = side === 'right' || side === 'bottom';
    edge.animate([{ transform: across ? 'scaleX(0)' : 'scaleY(0)' }, { transform: 'none' }], {
      duration: half,
      delay: second ? half : 0,
      easing: second ? 'ease-out' : 'ease-in',
      fill: 'backwards',
    });
  }
  cell.animate([{ transform: 'scale(1.15)' }, { transform: 'none' }], {
    duration: 160,
    delay: TRACE_MS,
    easing: 'ease-out',
  });
  trace
    .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, delay: TRACE_MS + 120, fill: 'forwards' })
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
