import type { Strings } from './i18n';
import { cellView, summarize, type State } from './state';

/** Text for the result strip, derived only from the state summary. */
export function resultText(state: State, t: Strings): string {
  const summary = summarize(state);
  switch (summary.kind) {
    case 'none': return t.hint;
    case 'row': return t.rowOnly(summary.row);
    case 'col': return t.colOnly(summary.col);
    case 'product': {
      const operation = t.operation(summary.row, summary.col, summary.text);
      const swapped = bothOrders(state);
      if (!swapped) return operation;
      return t.bothOrders(operation, t.operation(swapped.col, swapped.row, swapped.text));
    }
  }
}

/**
 * Swap states the property itself: both orders, the same result. Null
 * outside Swap, without a crossing, or with equal factors (a single order).
 */
function bothOrders(state: State): { row: number; col: number; text: string } | null {
  const { row, col } = state;
  if (state.mode !== 'swap' || !row || !col || row === col) return null;
  return { row, col, text: cellView(state, col, row).text };
}

/**
 * Both orders one above the other, each after its walk's mark (dot along
 * the row, diamond down the column), with the "=" signs in one column so
 * the equal results line up. Hidden from assistive technology: a hidden
 * line reads them as one sentence.
 */
function renderBothOrders(el: HTMLElement, state: State, t: Strings, text: string): void {
  const { row, col } = state;
  const lines = [
    { path: 'a', factors: t.factors(row, col), result: cellView(state, row, col).text },
    { path: 'b', factors: t.factors(col, row), result: cellView(state, col, row).text },
  ];
  const spoken = document.createElement('span');
  spoken.className = 'visually-hidden';
  spoken.textContent = text;
  const grid = document.createElement('span');
  grid.className = 'result-orders';
  grid.setAttribute('aria-hidden', 'true');
  for (const line of lines) {
    const mark = document.createElement('span');
    mark.className = 'result-mark';
    mark.dataset.path = line.path;
    const factors = document.createElement('span');
    factors.textContent = line.factors;
    const equals = document.createElement('span');
    equals.textContent = '=';
    const result = document.createElement('span');
    result.textContent = line.result;
    grid.append(mark, factors, equals, result);
  }
  el.replaceChildren(spoken, grid);
}

/** What each strip last showed, to touch its live region only on a real change. */
const shown = new WeakMap<HTMLElement, string>();

/**
 * `status` replaces the operation in modes without guides: in 'paint' it
 * is empty.
 */
export function renderResult(el: HTMLElement, state: State, t: Strings, status?: string): void {
  const text = status ?? resultText(state, t);
  const both = status === undefined && bothOrders(state) !== null;
  el.dataset.state = status !== undefined ? 'status' : both ? 'both' : summarize(state).kind;
  // While the guides jump to a random question, only the final one is announced.
  el.setAttribute('aria-busy', String(state.rolling));
  // Only touch the live region when the message really changes.
  const key = `${both}|${text}`;
  if (shown.get(el) === key) return;
  shown.set(el, key);
  if (both) renderBothOrders(el, state, t, text);
  else el.textContent = text;
}
