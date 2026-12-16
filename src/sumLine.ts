import type { SumLine } from './state';

/**
 * Writes a sum such as "6 + 6 + 6 + 6 = 24" into `el`. Each "+ 6" is its own
 * box so long sums wrap between terms, never inside one.
 */
export function renderSumLine(el: HTMLElement, line: Pick<SumLine, 'terms' | 'total'>): void {
  el.replaceChildren();
  const part = (className: string, text: string) => {
    const span = document.createElement('span');
    span.className = className;
    span.textContent = text;
    el.append(span);
  };
  line.terms.forEach((term, i) => part('sum-term', i === 0 ? String(term) : `+ ${term}`));
  part('sum-total', line.terms.length ? `= ${line.total}` : line.total);
}
