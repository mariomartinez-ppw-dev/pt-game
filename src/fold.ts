import type { Strings } from './i18n';
import { icons } from './icons';
import { extraPairs, factors, type Cell } from './math';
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

/** How many pairs "Several pairs" marks, the question's included. */
const PAIRS = 4;

/**
 * One shape per pair, each its own mirror image across the diagonal, so a
 * mark folded onto its twin covers it exactly. Told apart by shape, not by
 * color: the sheet also prints in black and white. The question's is the
 * circle.
 */
const SHAPES = [
  '<circle cx="50" cy="50" r="44"/>',
  '<rect x="8" y="8" width="84" height="84"/>',
  '<path d="M50 3L97 50L50 97L3 50Z"/>',
  '<circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="30"/>',
];

/**
 * The sheet to fold (GDD §4.1.1): one large table on a letter page, no
 * colors, the question's cell and its twin circled, and a dashed fold line
 * along the diagonal. The table's top and left margins are equal, so the
 * line runs from the page's corner through the table's corner (headers
 * included: the 3 on top folds onto the 3 on the left) and on to the right
 * edge. The whole page folds along it: nothing needs cutting. Against a
 * window, one circle shows through and lands on the other. `extra` adds
 * more pairs (cells above the diagonal), each with its own shape. Sizes in
 * cqw, as in src/print.ts.
 */
export function buildFoldSheet(row: number, col: number, t: Strings, extra: readonly Cell[] = []): HTMLElement {
  const page = document.createElement('div');
  page.className = 'fold-page';
  const pairs = [{ row, col }, ...extra];
  const shapeAt = (r: number, c: number) =>
    pairs.findIndex((pair) => (pair.row === r && pair.col === c) || (pair.row === c && pair.col === r));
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
      if (shape >= 0) {
        cell.dataset.question = '';
        const mark = document.createElementNS(SVG_NS, 'svg');
        mark.setAttribute('class', 'fold-mark');
        mark.setAttribute('viewBox', '0 0 100 100');
        mark.setAttribute('aria-hidden', 'true');
        mark.innerHTML = SHAPES[shape];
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
  const text = extra.length ? t.foldTextPairs : row === col ? t.foldText(result) : t.foldTextPair(result);
  make('p', 'fold-text', page, text);
  return page;
}

/**
 * "Print to fold", from the Twins panel after "Show": a choice between one
 * pair and several, a preview of the sheet and "Print" at the foot, like the
 * Paint print dialog. It uses the same print root, so the page on paper is the preview.
 */
export function createFoldDialog(dialog: HTMLDialogElement, printRoot: HTMLElement): FoldDialog {
  const { title, close } = createSheetHead(dialog, 'fold-dialog-title');

  // What to mark: the question's pair alone, or several pairs.
  const field = document.createElement('div');
  field.className = 'print-field';
  const fieldText = document.createElement('span');
  fieldText.id = 'fold-pairs-label';
  let several = false;
  const pairsPill = createSegmented(2, (index) => {
    several = index === 1;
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
  /** The other pairs, picked on opening: the preview and the paper show the same ones. */
  let extra: Cell[] = [];

  const sheet = (strings: Strings) => buildFoldSheet(question.row, question.col, strings, several ? extra : []);

  function refresh(): void {
    if (!t || !question.row) return;
    preview.replaceChildren(sheet(t));
    preview.setAttribute(
      'aria-label',
      several ? t.foldPreviewPairs(extra.length + 1) : t.foldPreview(question.row, question.col),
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
      extra = extraPairs(question, PAIRS - 1);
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
      pairsPill.options[1].textContent = strings.foldSeveralPairs;
      go.setAttribute('aria-label', strings.print);
      if (dialog.open) refresh();
    },
  };
}
