import type { Board } from './board';
import { nearestHole, tilesLeft } from './build';
import { pickStack, placeTile, type Store } from './state';

/** Movement (px) that turns a press on a stack into a drag instead of a tap. */
const DRAG_THRESHOLD = 8;
/** On a tray that scrolls: how long (ms) a finger rests on a stack to lift its tile. */
const HOLD_MS = 180;
/** Gap (px) between the finger and the floating tile's lower edge. */
const ABOVE_FINGER = 14;
/** Within this fraction of a cell from the aimed hole, the tile snaps into it. */
const SNAP = 0.5;

interface Press {
  pointerId: number;
  value: number;
  stack: HTMLElement;
  startX: number;
  startY: number;
  /**
   * 'wait': not moved yet. 'held': lifted by resting the finger, ready to
   * drag. 'drag': a tile is out. 'scroll': the browser scrolls the tray.
   */
  phase: 'wait' | 'held' | 'drag' | 'scroll';
  timer: ReturnType<typeof setTimeout> | undefined;
}

/**
 * Dragging a tile out of the tray (GDD §3.5), as well as tapping the stack
 * and then a hole (src/buildPanel.ts) and the keyboard.
 *
 * The tile floats above the finger, so the finger never hides it. The
 * magnet points it at the nearest free hole (src/build.ts), never only at
 * the right one; the guides mark that hole and the strip names it ("4 × 6",
 * no product). Close to it, the tile snaps in. Released with a hole aimed
 * at, the tile goes there; anywhere else, it goes back to its stack.
 *
 * When the whole tray fits, a tile comes out as soon as the finger moves.
 * When the tray scrolls (small phones), pulling a tile up and scrolling are
 * the same gesture, so it works like lists on a phone: a quick vertical
 * swipe scrolls, resting the finger a moment lifts the tile (then it
 * drags), and a sideways move takes it out at once.
 */
export function attachTileDrag(tray: HTMLElement, board: Board, store: Store): void {
  let press: Press | null = null;
  let float: HTMLElement | null = null;
  /** After a drag the browser may still send a click: it must not pick the stack. */
  let swallowClick = false;

  const scrolls = () => tray.scrollHeight > tray.clientHeight + 1;

  tray.addEventListener('pointerdown', (event) => {
    if (press || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const stack = (event.target as Element).closest<HTMLElement>('.stack');
    if (!stack || stack.getAttribute('aria-disabled') === 'true') return;
    // No capture yet: a plain tap must still reach the stack as a click.
    const current: Press = {
      pointerId: event.pointerId,
      value: Number(stack.textContent),
      stack,
      startX: event.clientX,
      startY: event.clientY,
      phase: 'wait',
      timer: undefined,
    };
    press = current;
    if (event.pointerType !== 'mouse' && scrolls()) {
      current.timer = setTimeout(() => {
        if (press !== current || current.phase !== 'wait') return;
        current.phase = 'held';
        stack.toggleAttribute('data-lifted', true);
      }, HOLD_MS);
    }
  });

  tray.addEventListener('pointermove', (event) => {
    if (!press || event.pointerId !== press.pointerId) return;
    if (press.phase === 'scroll') return;
    const dx = event.clientX - press.startX;
    const dy = event.clientY - press.startY;
    if (press.phase !== 'drag') {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < DRAG_THRESHOLD) return;
      clearTimeout(press.timer);
      const swipe = press.phase === 'wait' && press.timer !== undefined && Math.abs(dy) > Math.abs(dx);
      if (swipe) {
        // A quick vertical swipe on a tray that scrolls: the browser scrolls it.
        press.phase = 'scroll';
        return;
      }
      startDrag(press, event.pointerId);
    }
    moveTo(event.clientX, event.clientY);
  });

  // While a tile is held or dragged, the finger must not scroll the tray.
  tray.addEventListener(
    'touchmove',
    (event) => {
      if (press && (press.phase === 'held' || press.phase === 'drag')) event.preventDefault();
    },
    { passive: false },
  );

  function startDrag(current: Press, pointerId: number): void {
    current.phase = 'drag';
    current.stack.removeAttribute('data-lifted');
    // The tile is in the hand: its stack shows one less (src/buildPanel.ts).
    current.stack.toggleAttribute('data-carrying', true);
    current.stack.dataset.left = String(tilesLeft(store.get().placed, current.value) - 1);
    // A drag is not a tap: no pick afterwards.
    swallowClick = true;
    tray.setPointerCapture(pointerId);
    // Dragging replaces a pick: the hand holds only this tile.
    store.set({ picked: null });
    float = document.createElement('div');
    float.className = 'float-tile';
    float.setAttribute('aria-hidden', 'true');
    float.textContent = String(current.value);
    const box = current.stack.getBoundingClientRect();
    float.style.setProperty('--size', `${box.width}px`);
    document.body.append(float);
  }

  function moveTo(x: number, y: number): void {
    if (!press || !float) return;
    const area = board.dataArea();
    const size = parseFloat(float.style.getPropertyValue('--size'));
    // The tile's center, above the finger.
    const cx = x;
    const cy = y - ABOVE_FINGER - size / 2;
    const row = (cy - area.top) / area.cellHeight + 0.5;
    const col = (cx - area.left) / area.cellWidth + 0.5;
    const aim = nearestHole(store.get().placed, row, col);
    store.set({ aim });
    const snapped = aim !== null && Math.abs(aim.row - row) < SNAP && Math.abs(aim.col - col) < SNAP;
    if (aim && snapped) {
      float.style.left = `${area.left + (aim.col - 0.5) * area.cellWidth}px`;
      float.style.top = `${area.top + (aim.row - 0.5) * area.cellHeight}px`;
      float.style.setProperty('--shown', `${Math.min(area.cellWidth, area.cellHeight)}px`);
    } else {
      float.style.left = `${cx}px`;
      float.style.top = `${cy}px`;
      float.style.setProperty('--shown', `${size}px`);
    }
    float.toggleAttribute('data-snapped', snapped);
  }

  function end(event: PointerEvent, cancelled: boolean): void {
    if (!press || event.pointerId !== press.pointerId) return;
    const { value, phase, stack, timer } = press;
    press = null;
    clearTimeout(timer);
    stack.removeAttribute('data-lifted');
    if (stack.hasAttribute('data-carrying')) {
      stack.removeAttribute('data-carrying');
      stack.dataset.left = String(tilesLeft(store.get().placed, value));
    }
    if (phase === 'held') {
      // A finger rested on the stack and lifted where it was: a tap, as with
      // "Reveal" (GDD §3.3). The browser may send no click after a long press.
      swallowClick = true;
      if (!cancelled) store.set(pickStack(store.get(), value));
      return;
    }
    if (phase !== 'drag') return;
    const state = store.get();
    const aim = state.aim;
    store.set({ aim: null });
    if (!cancelled && aim && tilesLeft(state.placed, value) > 0) {
      store.set(placeTile(store.get(), aim.row, aim.col, value));
    }
    float?.remove();
    float = null;
  }
  tray.addEventListener('pointerup', (event) => end(event, false));
  tray.addEventListener('pointercancel', (event) => end(event, true));
  // A long press on a stack must not open the browser's menu or select text.
  tray.addEventListener('contextmenu', (event) => event.preventDefault());

  tray.addEventListener(
    'click',
    (event) => {
      if (!swallowClick) return;
      swallowClick = false;
      event.stopPropagation();
      event.preventDefault();
    },
    true,
  );
  // A click comes right after pointerup, or not at all: forget it afterwards.
  tray.addEventListener('pointerup', () => setTimeout(() => (swallowClick = false), 0));
}
