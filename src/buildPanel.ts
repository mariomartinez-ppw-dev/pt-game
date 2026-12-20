import type { Board } from './board';
import { stacks, tilesLeft, wrongTiles } from './build';
import type { Strings } from './i18n';
import { icons } from './icons';
import { onPress } from './press';
import {
  boardTiles, checkTiles, chooseRow, holeRows, pickStack, setBuildKind, takeApart,
  type BuildKind, type State, type Store,
} from './state';
import { TABLE_SIZE, factors } from './math';
import { createSegmented } from './segmented';
import { flyBack, loadPhysics, stopTumble, tumble, type Tile } from './tumble';
import { cellIndex } from './workshop';

export interface BuildPanel {
  /** The tray, where src/tileDrag.ts takes tiles out by dragging. */
  tray: HTMLElement;
  /**
   * A tile of `value` leaves its stack for the hand or the air (+1), or
   * comes back (−1): the stack shows it at once, before the state does.
   */
  carry(value: number, change: number): void;
  render(state: State, t: Strings): void;
}

/**
 * The 'build' mode panel (GDD §3.5), under the board: a pill (Free or
 * "Times table of n"), the tray and two actions.
 *
 * Choosing the times table (also when one is on) shows the numbers 1 to 10
 * where the tray goes; picking n brings back the tray with only its row's
 * ten tiles.
 *
 * The tray has one stack per value, smallest first, always in the same
 * place: its height says how many tiles are left, and an empty stack leaves
 * its dashed outline. Tap a stack, then a hole on the board. The keyboard
 * moves over the stacks with the arrows; Enter picks and goes to the board.
 *
 * "Check" sends the wrong tiles back, saying nothing else: the holes left
 * show where. "Take apart" empties the table after a confirmation in the
 * same place, never a dialog on top: "Take apart" splits into a red
 * "Take apart" that confirms and a round ✕ that cancels, and "Check"
 * stays where it is, dimmed. The confirm button ignores taps for a moment
 * after it appears, so a quick double tap on "Take apart" takes nothing apart.
 */
/** How long the confirm button of "Take apart" ignores taps after it appears. */
const CONFIRM_GUARD_MS = 400;

export function createBuildPanel(
  panel: HTMLElement,
  store: Store,
  board: Board,
  onPicked: () => void,
): BuildPanel {
  const KINDS: BuildKind[] = ['free', 'row'];
  const pill = createSegmented(KINDS.length, (index) => {
    cancelConfirm();
    store.set(setBuildKind(KINDS[index]));
  });
  pill.element.classList.add('build-kinds');

  const tray = document.createElement('div');
  tray.className = 'tray';
  tray.setAttribute('role', 'group');

  // "Times table of…": n from 1 to 10, where the tray goes until it is chosen.
  const chooser = document.createElement('div');
  chooser.className = 'row-choices';
  chooser.setAttribute('role', 'group');
  const choices = factors().map((n) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'row-choice';
    button.textContent = String(n);
    button.tabIndex = n === 1 ? 0 : -1;
    button.addEventListener('click', (event) => {
      store.set(chooseRow(n));
      // From the keyboard, on to the tray, whose stacks are now the row's.
      if (event.detail === 0) visibleStacks()[0]?.focus();
    });
    chooser.append(button);
    return button;
  });
  rove(chooser, () => choices);

  const buttons = stacks(store.get().placed).map(({ value }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'stack';
    button.textContent = String(value);
    button.tabIndex = -1;
    button.addEventListener('click', (event) => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      cancelConfirm();
      store.set(pickStack(store.get(), value));
      // From the keyboard (a click without a pointer), go on to the board.
      if (event.detail === 0 && store.get().picked === value) onPicked();
    });
    tray.append(button);
    return { value, button };
  });
  // A fade at the bottom says there are more stacks below (the tray scrolls
  // when it does not fit, so the board keeps its size).
  const markMore = () => {
    tray.toggleAttribute('data-more', tray.scrollTop + tray.clientHeight < tray.scrollHeight - 1);
    // Only a tray that scrolls lets the finger scroll it (src/tileDrag.ts).
    tray.toggleAttribute('data-scrolls', tray.scrollHeight > tray.clientHeight + 1);
  };
  tray.addEventListener('scroll', markMore, { passive: true });
  window.addEventListener('resize', markMore);
  const visibleStacks = () => buttons.map((b) => b.button).filter((button) => !button.hidden);
  rove(tray, visibleStacks);

  // Tiles out of their stacks but not on the board yet: dragged or falling.
  const inHand = new Map<number, number>();
  const buttonOf = (value: number) => buttons.find((b) => b.value === value)!.button;
  function showLeft(value: number): void {
    const state = store.get();
    const left = tilesLeft(boardTiles(state), value, holeRows(state)) - (inHand.get(value) ?? 0);
    buttonOf(value).dataset.left = String(Math.max(0, left));
  }
  function carry(value: number, change: number): void {
    const n = Math.max(0, (inHand.get(value) ?? 0) + change);
    if (n) inHand.set(value, n);
    else inHand.delete(value);
    showLeft(value);
  }
  /** A stack's place on screen; if scrolled out of view, the nearest edge of the tray. */
  function stackBox(value: number): DOMRect {
    const box = buttonOf(value).getBoundingClientRect();
    const view = tray.getBoundingClientRect();
    const top = Math.min(Math.max(box.top, view.top), view.bottom - box.height);
    return new DOMRect(box.left, top, box.width, box.height);
  }
  // While Check or Take apart plays, another press waits for it to end. The
  // buttons stay enabled, so the keyboard focus is never lost.
  let busy = false;
  async function play(tiles: Tile[], tremble: boolean, apply: () => void): Promise<void> {
    busy = true;
    await tumble(board, tiles, tremble, { stackBox, carry }, apply);
    busy = false;
  }
  /** Placed tiles; `falls` says which ones Check (or Take apart) drops. */
  function placedTiles(all: boolean): Tile[] {
    const placed = boardTiles(store.get());
    const wrong = new Set(wrongTiles(placed).map(({ row, col }) => cellIndex(row, col)));
    const tiles: Tile[] = [];
    for (const row of factors()) {
      for (const col of factors()) {
        const value = placed[cellIndex(row, col)];
        if (value) tiles.push({ row, col, value, falls: all || wrong.has(cellIndex(row, col)) });
      }
    }
    return tiles;
  }

  const action = (className: string) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    return button;
  };
  const checkButton = action('build-check');
  const apartButton = action('build-apart');
  const confirmButton = action('build-confirm');
  const cancelButton = action('build-cancel');
  cancelButton.innerHTML = icons.close;
  const actions = document.createElement('div');
  actions.className = 'build-actions';
  const confirmGroup = document.createElement('div');
  confirmGroup.className = 'build-confirming';
  confirmGroup.append(confirmButton, cancelButton);
  actions.append(checkButton, apartButton, confirmGroup);

  // Only for assistive technology: the board already shows what happened.
  const live = document.createElement('p');
  live.className = 'visually-hidden';
  live.setAttribute('aria-live', 'polite');
  panel.append(pill.element, tray, chooser, actions, live);

  let confirming = false;
  /** When the confirm button appeared: taps before CONFIRM_GUARD_MS are a double tap. */
  let confirmShownAt = 0;
  /** No tile on the board: nothing to check or take apart. */
  let empty = true;
  let texts: Strings | null = null;
  /** The tiles at the last render, to see one taken back by a tap; null out of Build. */
  let lastTiles: readonly number[] | null = null;
  let lastScope = '';

  /** A single tile gone from the board outside Check and Take apart: a tap took it back. */
  function takenBack(state: State): void {
    const tiles = boardTiles(state);
    const scope = `${state.buildKind} ${state.buildRow}`;
    const before = scope === lastScope ? lastTiles : null;
    lastTiles = tiles;
    lastScope = scope;
    if (!before || busy || before === tiles) return;
    let gone: number | null = null;
    for (let i = 0; i < tiles.length; i++) {
      if (tiles[i] === before[i]) continue;
      if (tiles[i] || gone !== null) return;
      gone = i;
    }
    if (gone === null) return;
    const row = Math.floor(gone / TABLE_SIZE) + 1;
    const col = (gone % TABLE_SIZE) + 1;
    if (cellIndex(row, col) !== gone) return;
    flyBack(board, { row, col, value: before[gone] }, { stackBox, carry });
  }

  function setConfirming(on: boolean): void {
    confirming = on;
    if (on) confirmShownAt = performance.now();
    panel.toggleAttribute('data-confirming', on);
    checkButton.disabled = on || empty;
    apartButton.hidden = on;
    confirmGroup.hidden = !on;
  }
  function cancelConfirm(): void {
    if (!confirming) return;
    setConfirming(false);
  }
  setConfirming(false);

  onPress(checkButton, async () => {
    if (busy) return;
    let fell = false;
    await play(placedTiles(false), true, () => {
      const before = boardTiles(store.get());
      store.set(checkTiles(store.get()));
      fell = boardTiles(store.get()) !== before;
      if (texts) live.textContent = fell ? texts.buildCheckedSome : texts.buildCheckedAll;
    });
    // The times table of n, complete and with nothing wrong: the two strokes
    // go round the whole row, like round a cell when a tile is placed. Only
    // after Check, never on placing the last tile: that would tell early.
    const state = store.get();
    const row = state.buildKind === 'row' ? state.buildRow : null;
    if (fell || row === null || state.mode !== 'build') return;
    if (factors().every((col) => boardTiles(state)[cellIndex(row, col)])) {
      board.traceRow(row);
      if (texts) live.textContent = texts.buildRowDone(row);
    }
  });
  apartButton.addEventListener('click', () => {
    setConfirming(true);
    cancelButton.focus();
  });
  confirmButton.addEventListener('click', () => {
    if (performance.now() - confirmShownAt < CONFIRM_GUARD_MS) return;
    setConfirming(false);
    apartButton.focus();
    if (busy) return;
    void play(placedTiles(true), false, () => {
      store.set(takeApart(store.get()));
      if (texts) live.textContent = texts.buildTakenApart;
    });
  });
  cancelButton.addEventListener('click', () => {
    setConfirming(false);
    apartButton.focus();
  });
  // Any other touch, or Escape, cancels: nothing is taken apart by surprise.
  document.addEventListener('pointerdown', (event) => {
    if (confirming && !confirmButton.contains(event.target as Node) && !cancelButton.contains(event.target as Node)) {
      cancelConfirm();
    }
  });
  panel.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !confirming) return;
    event.preventDefault();
    setConfirming(false);
    apartButton.focus();
  });

  function render(state: State, t: Strings): void {
    texts = t;
    const opening = panel.hidden && state.mode === 'build';
    panel.hidden = state.mode !== 'build';
    if (panel.hidden) {
      cancelConfirm();
      stopTumble();
      live.textContent = '';
      lastTiles = null;
      return;
    }
    takenBack(state);
    // The physics engine loads now, ready for the first Check.
    if (opening) void loadPhysics();
    const choosing = state.buildKind === 'row' && state.buildRow === null;
    pill.element.setAttribute('aria-label', t.buildKinds);
    pill.options[0].textContent = t.buildFree;
    pill.options[1].textContent = state.buildRow ? t.buildRowOf(state.buildRow) : t.buildRowAny;
    pill.select(KINDS.indexOf(state.buildKind));
    chooser.hidden = !choosing;
    chooser.setAttribute('aria-label', t.buildRowChoices);
    choices.forEach((button, i) => button.setAttribute('aria-label', t.buildRowOf(i + 1)));
    tray.hidden = choosing;
    tray.setAttribute('aria-label', t.tray);
    const tiles = boardTiles(state);
    // Free has every stack; the times table only its row's ten.
    const inTray = new Map(stacks(tiles, holeRows(state)).map((stack) => [stack.value, stack.left]));
    for (const { value, button } of buttons) {
      const left = inTray.get(value);
      button.hidden = left === undefined;
      if (left === undefined) continue;
      // A tile dragged or falling is out of its stack already.
      button.dataset.left = String(Math.max(0, left - (inHand.get(value) ?? 0)));
      button.setAttribute('aria-disabled', String(left === 0));
      button.setAttribute('aria-pressed', String(state.picked === value));
      button.setAttribute('aria-label', t.stackLabel(value, left));
    }
    resetRoving(tray, visibleStacks());
    markMore();
    empty = !tiles.some(Boolean);
    if (empty) cancelConfirm();
    checkButton.textContent = t.buildCheck;
    checkButton.disabled = empty || confirming;
    apartButton.textContent = t.takeApart;
    apartButton.disabled = empty;
    confirmButton.textContent = t.takeApart;
    cancelButton.setAttribute('aria-label', t.cancel);
  }

  return { tray, carry, render };
}

/**
 * Roving focus over a grid of buttons: one Tab stop, the arrows move
 * (up and down by the grid's column count), Home and End go to the ends.
 */
function rove(container: HTMLElement, items: () => HTMLElement[]): void {
  container.addEventListener('keydown', (event) => {
    const list = items();
    const index = list.indexOf(event.target as HTMLElement);
    if (index < 0) return;
    const columns = getComputedStyle(container).gridTemplateColumns.split(' ').length;
    const step: Record<string, number> = {
      ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns,
      Home: -index, End: list.length - 1 - index,
    };
    if (step[event.key] === undefined) return;
    event.preventDefault();
    list[Math.min(list.length - 1, Math.max(0, index + step[event.key]))].focus();
  });
  // The focused button is the Tab stop, however it got the focus.
  container.addEventListener('focusin', (event) => {
    const list = items();
    if (list.includes(event.target as HTMLElement)) resetRoving(container, list, event.target as HTMLElement);
  });
}

/** Makes `current` (or, if hidden, the first of `list`) the group's only Tab stop. */
function resetRoving(container: HTMLElement, list: HTMLElement[], current?: HTMLElement): void {
  const stop = current ?? list.find((item) => item.tabIndex === 0) ?? list[0];
  for (const item of container.querySelectorAll<HTMLElement>('button')) item.tabIndex = item === stop ? 0 : -1;
}
