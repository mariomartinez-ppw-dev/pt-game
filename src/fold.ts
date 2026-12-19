import type { Strings } from './i18n';
import { icons } from './icons';
import { factors } from './math';
import { createSegmented } from './segmented';
import { createSheetHead } from './sheet';
import { cellView, initialState } from './state';

export interface FoldDialog {
  /** Opens the preview for the question row × col (and its twin). */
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
 * Marks, each its own mirror image across the diagonal, so a mark folded
 * onto its twin covers it exactly. Told apart by shape, not by color: the
 * sheet also prints in black and white. The question's pair is circled; with
 * "Whole row", the rest of its row and column get squares.
 */
const CIRCLE = '<circle cx="50" cy="50" r="44"/>';
const SQUARE = '<rect x="8" y="8" width="84" height="84"/>';

/**
 * The sheet to fold (GDD §4.1.1): one large table on a letter page, no
 * colors, the question's cell and its twin circled, and a dashed fold line
 * along the diagonal. The table's top and left margins are equal, so the
 * line runs from the page's corner through the table's corner (headers
 * included: the 3 on top folds onto the 3 on the left) and on to the right
 * edge. The whole page folds along it: nothing needs cutting. Against a
 * window, one circle shows through and lands on the other. `wholeRow`
 * also marks the rest of the question's row and of the column with the same
 * factor: folded, the whole row lands on the whole column, every number on
 * its twin (the row is "8 added n times", the column "n added 8 times", as
 * in Swap). Always the same sheet for the same question. Sizes in cqw, as in
 * src/print.ts.
 */
export function buildFoldSheet(row: number, col: number, t: Strings, wholeRow = false): HTMLElement {
  const page = document.createElement('div');
  page.className = 'fold-page';
  const shapeAt = (r: number, c: number): string | null => {
    if ((r === row && c === col) || (r === col && c === row)) return CIRCLE;
    return wholeRow && (r === row || c === row) ? SQUARE : null;
  };
  const table = make('div', 'print-table fold-table', page);
  make('span', 'print-corner', table, '×');
  for (const c of factors()) make('span', 'print-header', table, String(c));
  for (const r of factors()) {
    make('span', 'print-header', table, String(r));
    for (const c of factors()) {
      const cell = make('span', 'print-cell', table, cellView(PAPER, r, c).text);
      if (r === 1) cell.dataset.top = '';
      if (c === 1) cell.dataset.left = '';
      const shape = shapeAt(r, c);
      if (shape) {
        cell.dataset.question = '';
        const mark = document.createElementNS(SVG_NS, 'svg');
        mark.setAttribute('class', 'fold-mark');
        mark.setAttribute('viewBox', '0 0 100 100');
        mark.setAttribute('aria-hidden', 'true');
        mark.innerHTML = shape;
        cell.append(mark);
      }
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
  const result = cellView(PAPER, row, col).text;
  const text = wholeRow ? t.foldTextRow(row) : row === col ? t.foldText(result) : t.foldTextPair(result);
  make('p', 'fold-text', page, text);
  return page;
}

/**
 * "Print to fold", from the Twins panel after "Show": a choice between the
 * question's pair and its whole row, a preview of the sheet and "Print" at the foot, like the
 * Paint print dialog. It uses the same print root, so the page on paper is the preview.
 */
export function createFoldDialog(dialog: HTMLDialogElement, printRoot: HTMLElement): FoldDialog {
  const { title, close } = createSheetHead(dialog, 'fold-dialog-title');

  // What to mark: the question's pair alone, or its whole row and column.
  const field = document.createElement('div');
  field.className = 'print-field';
  const fieldText = document.createElement('span');
  fieldText.id = 'fold-pairs-label';
  let wholeRow = false;
  const pairsPill = createSegmented(2, (index) => {
    wholeRow = index === 1;
    pairsPill.select(index);
    refresh();
  });
  pairsPill.element.classList.add('print-copies');
  pairsPill.element.setAttribute('aria-labelledby', fieldText.id);
  field.append(fieldText, pairsPill.element);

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
  dialog.append(field, preview, footer);

  let t: Strings | null = null;
  let question = { row: 0, col: 0 };

  const sheet = (strings: Strings) => buildFoldSheet(question.row, question.col, strings, wholeRow);

  function refresh(): void {
    if (!t || !question.row) return;
    preview.replaceChildren(sheet(t));
    preview.setAttribute(
      'aria-label',
      wholeRow ? t.foldPreviewRow(question.row) : t.foldPreview(question.row, question.col),
    );
  }

  go.addEventListener('click', () => {
    if (!t) return;
    printRoot.replaceChildren(sheet(t));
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
      fieldText.textContent = strings.foldMark;
      pairsPill.options[0].textContent = strings.foldOnePair;
      pairsPill.options[1].textContent = strings.foldWholeRow;
      go.setAttribute('aria-label', strings.print);
      if (dialog.open) refresh();
    },
  };
}
