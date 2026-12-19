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
      // Swap states the property itself: both orders, the same result.
      if (state.mode !== 'swap' || summary.row === summary.col) return operation;
      const swapped = cellView(state, summary.col, summary.row).text;
      return t.bothOrders(operation, t.operation(summary.col, summary.row, swapped));
    }
  }
}

/**
 * `status` replaces the operation in modes without guides: in 'paint' it
 * is empty.
 */
export function renderResult(el: HTMLElement, state: State, t: Strings, status?: string): void {
  const text = status ?? resultText(state, t);
  el.dataset.state = status === undefined ? summarize(state).kind : 'status';
  // While the guides jump to a random question, only the final one is announced.
  el.setAttribute('aria-busy', String(state.rolling));
  // Only touch the live region when the message really changes.
  if (el.textContent !== text) el.textContent = text;
}
