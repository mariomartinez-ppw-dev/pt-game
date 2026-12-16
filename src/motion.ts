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
