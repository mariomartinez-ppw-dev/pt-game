import type { Strings } from './i18n';
import { summarize, type State } from './state';

/** Text for the result strip, derived only from the state summary. */
export function resultText(state: State, t: Strings): string {
  const summary = summarize(state);
  switch (summary.kind) {
    case 'none': return t.hint;
    case 'row': return t.rowOnly(summary.row);
    case 'col': return t.colOnly(summary.col);
    case 'product': return t.operation(summary.row, summary.col, summary.text);
  }
}

/**
 * `status` replaces the operation in modes without guides: in 'paint' it
 * says what the finger will do ("Painting in green").
 */
export function renderResult(el: HTMLElement, state: State, t: Strings, status?: string): void {
  const text = status ?? resultText(state, t);
  el.dataset.state = status === undefined ? summarize(state).kind : 'status';
  // While the guides jump to a random question, only the final one is announced.
  el.setAttribute('aria-busy', String(state.rolling));
  // Only touch the live region when the message really changes.
  if (el.textContent !== text) el.textContent = text;
}
