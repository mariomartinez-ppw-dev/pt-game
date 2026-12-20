import type { Strings } from './i18n';

/**
 * Spots on the illustration (src/welcome.svg, viewBox 0 16 1024 936), as
 * percentages of its box. The boy on the right holds 24, 28 and 32: the next
 * hole of row 4 is 4 × 7. Each tile's spot is a strip, so a finger can hit it.
 */
const ART = { x: 0, y: 16, w: 1024, h: 936 };
const TILES = [
  { value: 24, left: 830, right: 893 },
  { value: 28, left: 893, right: 938 },
  { value: 32, left: 938, right: 1010 },
];
const TILES_TOP = 640;
const TILES_BOTTOM = 770;
/** Where the 28 is drawn in the boy's hand, and the center of the hole 4 × 7. */
const FROM = { x: 913, y: 699, turn: 14 };
const HOLE = { x: 619.2, y: 531.1 };
const ANSWER = 28;
const FLY_MS = 700;
const px = (x: number) => ((x - ART.x) / ART.w) * 100;
const py = (y: number) => ((y - ART.y) / ART.h) * 100;

/**
 * Whether to show the welcome screen (GDD §2.1): only on the first visit to
 * the plain address. A link with a route opens what it points to, and the
 * installed app always opens on the table.
 */
export function shouldWelcome(welcomed: boolean, hash: string, standalone: boolean): boolean {
  return !welcomed && !standalone && (hash === '' || hash === '#');
}

/**
 * The welcome screen: the illustration, the title, one line and "Enter".
 * No steps, no tutorial: one tap and the table is there, for good.
 * "About" in the menu opens it again; then the button says "Back" and
 * returns to where the child was (Escape too).
 * A riddle hides in the picture: helping the doubting boy (tapping his 28,
 * the tile for the hole 4 × 7) sends it from his hand to its place; then he
 * smiles and a dedication appears right under the drawing. The other tiles
 * do nothing: no error, as in Build. The drawing is inlined (loaded apart,
 * on first show) so its classes can change: `placed` and `solved`.
 */
export function createWelcome(root: HTMLElement, onLeave: (fromMenu: boolean) => void) {
  const figure = document.createElement('div');
  figure.className = 'welcome-figure';
  // The drawing, named as one image; the tiles' spots sit beside it.
  const artBox = document.createElement('div');
  artBox.className = 'welcome-art-box';
  artBox.setAttribute('role', 'img');
  let art: SVGSVGElement | null = null;
  let loading: Promise<void> | undefined;
  const loadArt = () =>
    (loading ??= import('./welcome.svg?raw').then(({ default: markup }) => {
      artBox.innerHTML = markup;
      art = artBox.querySelector('svg');
      if (solved) art?.classList.add('placed', 'solved');
    }));
  const placed = document.createElement('span');
  placed.className = 'welcome-placed';
  placed.setAttribute('aria-hidden', 'true');
  placed.textContent = String(ANSWER);
  placed.style.left = `${px(HOLE.x)}%`;
  placed.style.top = `${py(HOLE.y)}%`;
  placed.hidden = true;
  const tiles = TILES.map(({ value, left, right }) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'welcome-tile';
    tile.style.left = `${px(left)}%`;
    tile.style.width = `${px(right) - px(left)}%`;
    tile.style.top = `${py(TILES_TOP)}%`;
    tile.style.height = `${py(TILES_BOTTOM) - py(TILES_TOP)}%`;
    if (value === ANSWER) tile.addEventListener('click', () => solve());
    return { tile, value };
  });
  figure.append(artBox, ...tiles.map(({ tile }) => tile), placed);
  const dedication = document.createElement('p');
  dedication.className = 'welcome-dedication';
  dedication.setAttribute('aria-live', 'polite');
  let solved = false;
  let flight: Animation | undefined;

  function solve(): void {
    if (solved) return;
    solved = true;
    placed.hidden = false;
    art?.classList.add('placed');
    const reveal = () => {
      if (!solved) return;
      art?.classList.add('solved');
      if (texts) dedication.textContent = texts.dedication;
    };
    // Asked here, not on import: the pure shouldWelcome is tested without a browser.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      reveal();
      return;
    }
    const dx = px(FROM.x) - px(HOLE.x);
    const dy = py(FROM.y) - py(HOLE.y);
    // From the boy's hand to the hole: percentages of the figure, in its own units.
    const start = `translate(-50%, -50%) translate(calc(${dx} * 1cqw), calc(${dy} * 1cqh)) rotate(${FROM.turn}deg) scale(0.8)`;
    flight = placed.animate(
        [
          { transform: start, fontWeight: 700 },
          { transform: 'translate(-50%, -50%)', fontWeight: 500 },
        ],
      { duration: FLY_MS, easing: 'cubic-bezier(0.3, 0.7, 0.4, 1)' },
    );
    flight.finished.then(reveal, reveal);
  }

  function reset(): void {
    solved = false;
    flight?.cancel();
    placed.hidden = true;
    art?.classList.remove('placed', 'solved');
    dedication.textContent = '';
  }
  const title = document.createElement('h1');
  title.className = 'welcome-title';
  const lead = document.createElement('p');
  lead.className = 'welcome-lead';
  const enter = document.createElement('button');
  enter.type = 'button';
  enter.className = 'welcome-enter';
  let fromMenu = false;
  let texts: Strings | undefined;
  const label = () => {
    if (texts) enter.textContent = fromMenu ? texts.welcomeBack : texts.welcomeEnter;
  };
  const leave = () => {
    root.hidden = true;
    onLeave(fromMenu);
  };
  enter.addEventListener('click', leave);
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && fromMenu) leave();
  });
  const text = document.createElement('div');
  text.className = 'welcome-text';
  text.append(title, lead, enter);
  // The drawing and the dedication's line under it, kept empty until solved.
  const stage = document.createElement('div');
  stage.className = 'welcome-stage';
  stage.append(figure, dedication);
  root.append(stage, text);

  return {
    /** Hides the screen without leaving through its button (the address changed). */
    dismiss() {
      root.hidden = true;
    },
    /** Shows the screen; from the menu, its button says "Back". */
    show(menu: boolean) {
      fromMenu = menu;
      reset();
      void loadArt();
      label();
      root.hidden = false;
      if (menu) enter.focus();
    },
    render(t: Strings) {
      texts = t;
      artBox.setAttribute('aria-label', t.welcomeArt);
      title.textContent = t.appTitle;
      lead.textContent = t.welcomeLead;
      for (const { tile, value } of tiles) tile.setAttribute('aria-label', t.welcomeTile(value));
      if (solved) dedication.textContent = t.dedication;
      label();
    },
  };
}
