import type { Strings } from './i18n';
import {
  addGroup,
  backToTable,
  removeGroup,
  sumView,
  swapFactors,
  type State,
  type Store,
  type SumLine,
} from './state';

function make<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  parent: HTMLElement,
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  el.className = className;
  parent.append(el);
  return el;
}

export interface SumCard {
  render(state: State, t: Strings): void;
  /** Puts the focus on "+", for when the mode has just been chosen. */
  focus(): void;
}

/**
 * The 'sum' mode card: builds 4 × 6 as 6 + 6 + 6 + 6, one group at a time,
 * starting from zero. Guides stay on the chosen operation; the board marks
 * the cells of the column reached so far.
 *
 * The card is kept short so the board keeps its size: its title ("4 groups
 * of 6") lives under the result strip, and swap and close share one row.
 * Without a selected cell, a one-line hint takes its place.
 */
export function createSumCard(
  card: HTMLElement,
  title: HTMLElement,
  empty: HTMLElement,
  store: Store,
  onClose: () => void,
): SumCard {
  card.setAttribute('aria-labelledby', title.id);

  const actions = make('div', 'sum-actions', card);
  const swap = make('button', 'sum-swap', actions);
  swap.type = 'button';
  const close = make('button', 'sum-close', actions);
  close.type = 'button';

  // After a swap, the previous operation's complete sum stays above as a reference.
  const reference = make('p', 'sum-expression sum-reference', card);
  const expression = make('p', 'sum-expression', card);
  const live = make('p', 'visually-hidden', card);
  live.setAttribute('aria-live', 'polite');

  const controls = make('div', 'sum-controls', card);
  const remove = make('button', 'sum-step', controls);
  remove.type = 'button';
  remove.textContent = '−';
  const progress = make('span', 'sum-progress', controls);
  const add = make('button', 'sum-step sum-add', controls);
  add.type = 'button';
  add.textContent = '+';

  close.addEventListener('click', () => {
    store.set(backToTable());
    onClose();
  });
  add.addEventListener('click', () => store.set(addGroup(store.get())));
  remove.addEventListener('click', () => store.set(removeGroup(store.get())));
  swap.addEventListener('click', () => store.set(swapFactors(store.get())));

  /** Each "+ 6" is its own box so long sums wrap between terms, never inside one. */
  function renderLine(el: HTMLElement, line: SumLine): void {
    el.replaceChildren();
    line.terms.forEach((term, i) => {
      make('span', 'sum-term', el).textContent = i === 0 ? String(term) : `+ ${term}`;
    });
    make('span', 'sum-total', el).textContent = line.terms.length ? `= ${line.total}` : line.total;
  }

  let lastKey = '';

  function render(state: State, t: Strings): void {
    const view = sumView(state);
    card.hidden = view === null;
    title.hidden = view === null;
    empty.hidden = !(state.mode === 'sum' && view === null);
    empty.textContent = t.sumEmpty;
    if (!view) {
      lastKey = '';
      return;
    }

    title.textContent = t.groupsOf(view.groups, view.size);
    close.textContent = t.close;
    add.setAttribute('aria-label', t.addGroup);
    remove.setAttribute('aria-label', t.removeGroup);
    progress.textContent = t.sumProgress(view.added, view.groups);
    add.disabled = !view.canAdd;
    remove.disabled = !view.canRemove;
    swap.textContent = t.swap(view.groups, view.size);
    swap.disabled = !view.canSwap;

    const ref = view.reference;
    // The language (via one of its texts) is part of the key, so a language
    // change rewrites the accessible texts too.
    const key = JSON.stringify([view.terms, view.total, ref, t.close]);
    if (key === lastKey) return;
    lastKey = key;

    reference.hidden = ref === null;
    if (ref) {
      renderLine(reference, ref);
      reference.setAttribute('aria-label', t.cellLabel(ref.groups, ref.size, ref.total));
    }
    renderLine(expression, view);
    const current = t.cellLabel(view.added, view.size, view.total);
    live.textContent = ref ? `${t.cellLabel(ref.groups, ref.size, ref.total)}. ${current}` : current;
  }

  return { render, focus: () => add.focus() };
}
