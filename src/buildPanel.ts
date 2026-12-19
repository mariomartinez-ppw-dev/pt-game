import { stacks } from './build';
import type { Strings } from './i18n';
import { icons } from './icons';
import { onPress } from './press';
import { checkTiles, pickStack, takeApart, type State, type Store } from './state';

export interface BuildPanel {
  /** The tray, where src/tileDrag.ts takes tiles out by dragging. */
  tray: HTMLElement;
  render(state: State, t: Strings): void;
}

/**
 * The 'build' mode panel (GDD §3.5), under the board: the tray and two
 * actions.
 *
 * The tray has one stack per value, smallest first, always in the same
 * place: its height says how many tiles are left, and an empty stack leaves
 * its dashed outline. Tap a stack, then a hole on the board. The keyboard
 * moves over the stacks with the arrows; Enter picks and goes to the board.
 *
 * "Check" sends the wrong tiles back, saying nothing else: the holes left
 * show where. "Take apart" empties the table after a confirmation in the
 * same place, never a dialog on top: the confirm button takes "Check"'s
 * place and a ✕ takes its own, so a quick double tap cancels.
 */
export function createBuildPanel(panel: HTMLElement, store: Store, onPicked: () => void): BuildPanel {
  const tray = document.createElement('div');
  tray.className = 'tray';
  tray.setAttribute('role', 'group');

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
  let focusable = buttons[0].button;
  focusable.tabIndex = 0;

  tray.addEventListener('keydown', (event) => {
    const index = buttons.findIndex(({ button }) => button === event.target);
    if (index < 0) return;
    const columns = getComputedStyle(tray).gridTemplateColumns.split(' ').length;
    const step: Record<string, number> = {
      ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns,
      Home: -index, End: buttons.length - 1 - index,
    };
    if (step[event.key] === undefined) return;
    event.preventDefault();
    const next = buttons[Math.min(buttons.length - 1, Math.max(0, index + step[event.key]))].button;
    focusable.tabIndex = -1;
    next.tabIndex = 0;
    focusable = next;
    next.focus();
  });
  tray.addEventListener('focusin', (event) => {
    const button = buttons.find((b) => b.button === event.target)?.button;
    if (!button || button === focusable) return;
    focusable.tabIndex = -1;
    button.tabIndex = 0;
    focusable = button;
  });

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
  actions.append(checkButton, confirmButton, apartButton, cancelButton);

  // Only for assistive technology: the board already shows what happened.
  const live = document.createElement('p');
  live.className = 'visually-hidden';
  live.setAttribute('aria-live', 'polite');
  panel.append(tray, actions, live);

  let confirming = false;
  let texts: Strings | null = null;

  function setConfirming(on: boolean): void {
    confirming = on;
    panel.toggleAttribute('data-confirming', on);
    checkButton.hidden = on;
    apartButton.hidden = on;
    confirmButton.hidden = !on;
    cancelButton.hidden = !on;
  }
  function cancelConfirm(): void {
    if (!confirming) return;
    setConfirming(false);
  }
  setConfirming(false);

  onPress(checkButton, () => {
    const before = store.get().placed;
    store.set(checkTiles(store.get()));
    const fell = store.get().placed !== before;
    if (texts) live.textContent = fell ? texts.buildCheckedSome : texts.buildCheckedAll;
  });
  apartButton.addEventListener('click', () => {
    setConfirming(true);
    cancelButton.focus();
  });
  confirmButton.addEventListener('click', () => {
    setConfirming(false);
    store.set(takeApart(store.get()));
    if (texts) live.textContent = texts.buildTakenApart;
    apartButton.focus();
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

  return {
    tray,
    render(state, t) {
      texts = t;
      panel.hidden = state.mode !== 'build';
      if (panel.hidden) {
        cancelConfirm();
        live.textContent = '';
        return;
      }
      tray.setAttribute('aria-label', t.tray);
      stacks(state.placed).forEach(({ value, left }, i) => {
        const { button } = buttons[i];
        // A tile being dragged is out of its stack already (src/tileDrag.ts).
        button.dataset.left = String(left - (button.hasAttribute('data-carrying') ? 1 : 0));
        button.setAttribute('aria-disabled', String(left === 0));
        button.setAttribute('aria-pressed', String(state.picked === value));
        button.setAttribute('aria-label', t.stackLabel(value, left));
      });
      markMore();
      const empty = !state.placed.some(Boolean);
      if (empty) cancelConfirm();
      checkButton.textContent = t.buildCheck;
      checkButton.disabled = empty;
      apartButton.textContent = t.takeApart;
      apartButton.disabled = empty;
      confirmButton.textContent = t.takeApart;
      cancelButton.setAttribute('aria-label', t.cancel);
    },
  };
}
