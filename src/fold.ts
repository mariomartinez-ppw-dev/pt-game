import type { Strings } from './i18n';
import { icons } from './icons';
import { factors } from './math';
import { createSheetHead } from './sheet';
import { cellView, initialState } from './state';

export interface FoldDialog {
  /** Opens the preview for the question row × col. */
  open(row: number, col: number): void;
  render(t: Strings): void;
}

/** Products on paper come through cellView too, as on screen. */
const PAPER = { ...initialState, mode: 'paint' as const };

const SVG_NS = 'http://www.w3.org/2000/svg';

function make(tag: string, className: string, parent: Element, text = ''): HTMLElement {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  parent.append(el);
  return el;
}

/**
 * The sheet to fold (GDD §4.1.1): one large table on a letter page, no
 * colors, the question's cell circled, and a dashed fold line along the
 * diagonal. The table's top and left margins are equal, so the line runs
 * from the page's corner through the table's corner (headers included: the
 * 3 on top folds onto the 3 on the left) and on to the right edge. The whole
 * page folds along it: nothing needs cutting. Against a window, the circle
 * shows through and lands on the twin. Sizes in cqw, as in src/print.ts.
 */
export function buildFoldSheet(row: number, col: number, t: Strings): HTMLElement {
  const page = document.createElement('div');
  page.className = 'fold-page';
  const table = make('div', 'print-table fold-table', page);
  make('span', 'print-corner', table, '×');
  for (const c of factors()) make('span', 'print-header', table, String(c));
  for (const r of factors()) {
    make('span', 'print-header', table, String(r));
    for (const c of factors()) {
      const cell = make('span', 'print-cell', table, cellView(PAPER, r, c).text);
      if (r === 1) cell.dataset.top = '';
      if (c === 1) cell.dataset.left = '';
      if (r === row && c === col) cell.dataset.question = '';
    }
  }
  // A square over the page's top: its diagonal is the fold.
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'fold-line');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('aria-hidden', 'true');
  const line = document.createElementNS(SVG_NS, 'line');
  for (const [name, value] of [['x1', '0'], ['y1', '0'], ['x2', '100'], ['y2', '100']]) line.setAttribute(name, value);
  svg.append(line);
  page.append(svg);
  make('p', 'fold-text', page, t.foldText(cellView(PAPER, row, col).text));
  return page;
}

/**
 * "Print to fold", from the Twins panel after "Show": a preview of the sheet
 * and "Print" at the foot, like the Paint print dialog but with nothing to
 * choose. It uses the same print root, so the page on paper is the preview.
 */
export function createFoldDialog(dialog: HTMLDialogElement, printRoot: HTMLElement): FoldDialog {
  const { title, close } = createSheetHead(dialog, 'fold-dialog-title');
  const preview = document.createElement('div');
  preview.className = 'print-preview fold-preview';
  preview.setAttribute('role', 'img');
  const tip = document.createElement('p');
  tip.className = 'print-tip';
  const go = document.createElement('button');
  go.type = 'button';
  go.className = 'print-go';
  go.innerHTML = icons.print;
  const footer = document.createElement('div');
  footer.className = 'print-footer';
  footer.append(tip, go);
  dialog.append(preview, footer);

  let t: Strings | null = null;
  let question = { row: 0, col: 0 };

  function refresh(): void {
    if (!t || !question.row) return;
    preview.replaceChildren(buildFoldSheet(question.row, question.col, t));
    preview.setAttribute('aria-label', t.foldPreview(question.row, question.col));
  }

  go.addEventListener('click', () => {
    if (!t) return;
    printRoot.replaceChildren(buildFoldSheet(question.row, question.col, t));
    dialog.close();
    // Let the dialog leave the screen before the system dialog takes over.
    // src/print.ts empties the print root after printing.
    requestAnimationFrame(() => window.print());
  });

  return {
    open(row, col) {
      question = { row, col };
      refresh();
      dialog.showModal();
      go.focus();
    },
    render(strings) {
      if (strings === t) return;
      t = strings;
      title.textContent = strings.foldTitle;
      close.setAttribute('aria-label', strings.close);
      tip.textContent = strings.foldTip;
      go.setAttribute('aria-label', strings.print);
      if (dialog.open) refresh();
    },
  };
}
