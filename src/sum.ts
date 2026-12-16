import type { Strings } from './i18n';
import {
  addStep,
  removeStep,
  setSumShape,
  sumView,
  type State,
  type Store,
  type SumShape,
  type SumView,
} from './state';
import { fadeIn } from './motion';
import { onPress } from './press';
import { createSegmented } from './segmented';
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

const SHAPES: readonly SumShape[] = ['numbers', 'squares'];

/** "2 columns of 3 squares = 6", wrapping like a sum ("0" before any column). */
function renderSquaresLine(el: HTMLElement, view: SumView, t: Strings): void {
  el.replaceChildren();
  const part = (className: string, text: string) => {
    const span = document.createElement('span');
    span.className = className;
    span.textContent = text;
    el.append(span);
  };
  if (view.added) part('sum-words', t.columnsOf(view.added, view.term));
  part('sum-total', view.added ? `= ${view.total}` : view.total);
}

/**
 * The 'sum' mode card: builds 3 × 4 as 3 + 3 + 3 + 3, one step at a time
 * along the row (3, 6, 9, 12: the row's table, as it is recited), starting
 * from zero. Guides stay on the chosen operation; the board marks the cells
 * of the row reached so far.
 *
 * Two tabs show the same walk: Numbers (the sum) and Squares (each step is
 * one more column of 3 squares, drawn as a rectangle on the board). Title,
 * "−", "+" and progress are shared, and switching tabs keeps the step.
 *
 * Its title ("3 added 4 times") sits right above the sum it describes.
 * There is no "Close": modes are left from the menu.
 * Without a selected cell, a one-line hint takes its place.
 */
export function createSumCard(
  card: HTMLElement,
  title: HTMLElement,
  empty: HTMLElement,
  store: Store,
): SumCard {
  card.setAttribute('aria-labelledby', title.id);

  const panel = document.createElement('div');
  panel.className = 'sum-panel';
  panel.id = 'sum-panel';
  panel.setAttribute('role', 'tabpanel');
  const expression = make('p', 'sum-expression', panel);

  const tabs = createSegmented(SHAPES.length, (index) => store.set(setSumShape(SHAPES[index])));
  tabs.element.classList.add('sum-tabs');
  SHAPES.forEach((shape, i) => {
    tabs.options[i].id = `sum-tab-${shape}`;
    tabs.options[i].setAttribute('aria-controls', panel.id);
  });
  card.prepend(tabs.element);
  card.append(panel);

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

  onPress(add, () => store.set(addStep(store.get())));
  onPress(remove, () => store.set(removeStep(store.get())));

  let lastKey = '';
  let lastShape: SumShape | null = null;

  function render(state: State, t: Strings): void {
    const view = sumView(state);
    card.hidden = view === null;
    empty.hidden = !(state.mode === 'sum' && view === null);
    empty.textContent = t.sumEmpty;
    if (!view) {
      lastKey = '';
      lastShape = null;
      return;
    }

    const squares = view.shape === 'squares';
    tabs.element.setAttribute('aria-label', t.sumTabs);
    tabs.options[0].textContent = t.sumNumbers;
    tabs.options[1].textContent = t.sumSquares;
    tabs.select(SHAPES.indexOf(view.shape));
    panel.setAttribute('aria-labelledby', `sum-tab-${view.shape}`);
    const switched = lastShape !== null && lastShape !== view.shape;
    lastShape = view.shape;

    title.textContent = t.addedTimes(view.term, view.steps);
    add.setAttribute('aria-label', squares ? t.addColumn(view.term) : t.addTerm(view.term));
    remove.setAttribute('aria-label', squares ? t.removeColumn(view.term) : t.removeTerm(view.term));
    progress.textContent = t.sumProgress(view.added, view.steps);
    add.disabled = !view.canAdd;
    remove.disabled = !view.canRemove;

    // The language (via one of its texts) is part of the key, so a language
    // change rewrites the accessible text too.
    const key = JSON.stringify([view.terms, view.total, view.shape, t.close]);
    if (key === lastKey) return;
    lastKey = key;

    if (squares) {
      renderSquaresLine(expression, view, t);
      live.textContent = t.squaresLabel(view.added, view.term, view.total);
    } else {
      renderSumLine(expression, view);
      live.textContent = t.sumLabel(view.term, view.added, view.total);
    }
    // Only the description changes between tabs; the total stays still,
    // since it is what both views share.
    if (switched) {
      for (const part of expression.children) {
        if (!part.classList.contains('sum-total')) fadeIn(part as HTMLElement);
      }
    }
  }

  return { render, focus: () => add.focus() };
}
