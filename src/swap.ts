import type { Strings } from './i18n';
import { swapView, type State, type SumLine, type SwapPath } from './state';
import { renderSumLine } from './sumLine';

export interface SwapPanel {
  render(state: State, t: Strings): void;
}

interface LineEls {
  line: HTMLElement;
  caption: HTMLElement;
  expression: HTMLElement;
}

/**
 * The 'swap' curiosity panel (GDD §4.1): for 4 × 6, "4 added 6 times" (along
 * the row) and "6 added 4 times" (down the column) as two complete sums, one
 * above the other; both walks end at the same cell. Each line starts with
 * the same mark (dot or diamond) as its walk on the board, so the pairing
 * does not rely on color. There are
 * no buttons: moving a guide updates both sums. No "Close": modes are left
 * from the menu.
 */
export function createSwapPanel(panel: HTMLElement): SwapPanel {
  function makeLine(path: Exclude<SwapPath, 'ab'>): LineEls {
    const line = document.createElement('div');
    line.className = 'swap-line';
    line.dataset.path = path;
    const mark = document.createElement('span');
    mark.className = 'swap-mark';
    mark.setAttribute('aria-hidden', 'true');
    const body = document.createElement('div');
    body.className = 'swap-body';
    const caption = document.createElement('p');
    caption.className = 'swap-caption';
    const expression = document.createElement('p');
    expression.className = 'sum-expression swap-expression';
    expression.setAttribute('aria-hidden', 'true');
    body.append(caption, expression);
    line.append(mark, body);
    panel.append(line);
    return { line, caption, expression };
  }

  const a = makeLine('a');
  const b = makeLine('b');
  const note = document.createElement('p');
  note.className = 'swap-note';
  const live = document.createElement('p');
  live.className = 'visually-hidden';
  live.setAttribute('aria-live', 'polite');
  panel.append(note, live);

  function fill(els: LineEls, line: SumLine, t: Strings): string {
    const label = t.sumLabel(line.term, line.times, line.total);
    els.caption.textContent = t.addedTimes(line.term, line.times);
    renderSumLine(els.expression, line);
    // The caption is read; the expression is hidden from assistive technology,
    // so the label carries the total.
    els.caption.setAttribute('aria-label', label);
    return label;
  }

  let lastKey = '';

  return {
    render(state, t) {
      panel.hidden = state.mode !== 'swap';
      if (panel.hidden) {
        lastKey = '';
        return;
      }
      const view = swapView(state);
      const key = JSON.stringify([view, t.swapEmpty]);
      if (key === lastKey) return;
      lastKey = key;

      a.line.hidden = view === null;
      b.line.hidden = view?.b == null;
      note.hidden = view !== null && view.b !== null;
      note.textContent = view ? t.swapSameSum : t.swapEmpty;
      if (!view) {
        live.textContent = '';
        return;
      }
      const labels = [fill(a, view.a, t)];
      if (view.b) labels.push(fill(b, view.b, t));
      else labels.push(t.swapSameSum);
      live.textContent = labels.join('. ');
    },
  };
}
