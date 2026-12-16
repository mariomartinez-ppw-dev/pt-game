const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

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
