import type { Strings } from './i18n';
import {
  addGroup,
  closeSum,
  openSum,
  removeGroup,
  summarize,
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

/**
 * "View as a sum" card: builds 4 × 6 as 6 + 6 + 6 + 6, one group at a time,
 * starting from zero. Guides stay on the chosen operation; the board marks
 * the cells of the column reached so far.
 */
export function createSumCard(
  openButton: HTMLButtonElement,
  card: HTMLElement,
  store: Store,
  t: Strings,
): (state: State) => void {
  openButton.textContent = t.viewAsSum;

  const head = make('div', 'sum-head', card);
  const title = make('h2', 'sum-title', head);
  title.id = 'sum-title';
  card.setAttribute('aria-labelledby', title.id);
  const close = make('button', 'sum-close', head);
  close.type = 'button';
  close.textContent = t.close;

  // After a swap, the previous operation's complete sum stays above as a reference.
  const reference = make('p', 'sum-expression sum-reference', card);
  const expression = make('p', 'sum-expression', card);
  const live = make('p', 'visually-hidden', card);
  live.setAttribute('aria-live', 'polite');

  const controls = make('div', 'sum-controls', card);
  const remove = make('button', 'sum-step', controls);
  remove.type = 'button';
  remove.textContent = '−';
  remove.setAttribute('aria-label', t.removeGroup);
  const progress = make('span', 'sum-progress', controls);
  const add = make('button', 'sum-step sum-add', controls);
  add.type = 'button';
  add.textContent = '+';
  add.setAttribute('aria-label', t.addGroup);

  const swap = make('button', 'sum-swap', card);
  swap.type = 'button';

  openButton.addEventListener('click', () => {
    store.set(openSum());
    add.focus();
  });
  close.addEventListener('click', () => {
    store.set(closeSum());
    openButton.focus();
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

  return function render(state: State): void {
    const view = sumView(state);
    openButton.hidden = view !== null || summarize(state).kind !== 'product';
    card.hidden = view === null;
    if (!view) {
      lastKey = '';
      return;
    }

    title.textContent = t.groupsOf(view.groups, view.size);
    progress.textContent = t.sumProgress(view.added, view.groups);
    add.disabled = !view.canAdd;
    remove.disabled = !view.canRemove;
    swap.textContent = t.swap(view.groups, view.size);
    swap.disabled = !view.canSwap;

    const ref = view.reference;
    const key = JSON.stringify([view.terms, view.total, ref]);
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
  };
}
