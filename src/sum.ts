import type { Strings } from './i18n';
import { addGroup, removeGroup, sumView, type State, type Store } from './state';
import { renderSumLine } from './sumLine';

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
 * of 6") lives under the result strip. There is no "Close": modes are
 * left from the menu.
 * Without a selected cell, a one-line hint takes its place.
 */
export function createSumCard(
  card: HTMLElement,
  title: HTMLElement,
  empty: HTMLElement,
  store: Store,
): SumCard {
  card.setAttribute('aria-labelledby', title.id);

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

  add.addEventListener('click', () => store.set(addGroup(store.get())));
  remove.addEventListener('click', () => store.set(removeGroup(store.get())));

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
    add.setAttribute('aria-label', t.addGroup);
    remove.setAttribute('aria-label', t.removeGroup);
    progress.textContent = t.sumProgress(view.added, view.groups);
    add.disabled = !view.canAdd;
    remove.disabled = !view.canRemove;

    // The language (via one of its texts) is part of the key, so a language
    // change rewrites the accessible text too.
    const key = JSON.stringify([view.terms, view.total, t.addGroup]);
    if (key === lastKey) return;
    lastKey = key;

    renderSumLine(expression, view);
    live.textContent = t.cellLabel(view.added, view.size, view.total);
  }

  return { render, focus: () => add.focus() };
}
