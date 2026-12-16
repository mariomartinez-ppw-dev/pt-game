import type { Strings } from './i18n';
import { factors } from './math';
import { icons } from './icons';
import { NAME_MAX } from './prefs';
import { createSegmented } from './segmented';
import { createSheetHead } from './sheet';
import { cellView, initialState } from './state';
import { cellIndex, type Cells, type Workshop } from './workshop';

export interface PrintDialog {
  open(): void;
  render(t: Strings): void;
}

/** Products on paper come through cellView too, as on screen (nothing is covered in paint). */
const PAPER = { ...initialState, mode: 'paint' as const };

function make(tag: string, className: string, parent: HTMLElement, text = ''): HTMLElement {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  parent.append(el);
  return el;
}

/** Copies on one sheet: each takes a quarter of the page. */
export const MAX_COPIES = 4;

/** One copy: its title and the table, with the child's colors and every product. */
function buildCopy(cells: Cells, title: string, parent: HTMLElement): void {
  const copy = make('div', 'print-copy', parent);
  make('h1', 'print-title', copy, title);
  const table = make('div', 'print-table', copy);
  make('span', 'print-corner', table, '×');
  for (const col of factors()) make('span', 'print-header', table, String(col));
  for (const row of factors()) {
    make('span', 'print-header', table, String(row));
    for (const col of factors()) {
      const cell = make('span', 'print-cell', table, cellView(PAPER, row, col).text);
      const color = cells[cellIndex(row, col)];
      if (color) cell.dataset.paint = String(color);
      if (row === 1) cell.dataset.top = '';
      if (col === 1) cell.dataset.left = '';
    }
  }
}

/**
 * The printed sheet (GDD §5.3): a letter page split in four quarters, with
 * `copies` copies filled left to right, top to bottom, each framed by dashed
 * cut lines. Its sizes are fractions of its container (cqw), so the same
 * sheet is the preview in the dialog and the page on paper.
 */
export function buildSheet(cells: Cells, title: string, copies: number): HTMLElement {
  const page = document.createElement('div');
  page.className = 'print-page';
  const count = Math.min(MAX_COPIES, Math.max(1, Math.trunc(copies)));
  for (let i = 0; i < count; i++) buildCopy(cells, title, page);
  return page;
}

/**
 * "Print", from the Paint panel: a dialog to prepare the sheet, never a print
 * of the screen. The name for the title (optional, remembered on the device
 * once printed), how many copies on the sheet (1 to 4, a pill), a preview of
 * the real sheet across the dialog's width, and "Print", pinned to the
 * dialog's foot, which opens the system's print dialog (also for a PDF).
 */
export function createPrintDialog(
  dialog: HTMLDialogElement,
  printRoot: HTMLElement,
  workshop: Workshop,
  name: { get(): string; set(name: string): void },
): PrintDialog {
  const { title, close } = createSheetHead(dialog, 'print-dialog-title');

  const field = document.createElement('label');
  field.className = 'print-field';
  const fieldText = document.createElement('span');
  const input = document.createElement('input');
  input.type = 'text';
  input.maxLength = NAME_MAX;
  input.autocomplete = 'off';
  input.spellcheck = false;
  field.append(fieldText, input);

  const copiesField = document.createElement('div');
  copiesField.className = 'print-field';
  const copiesText = document.createElement('span');
  copiesText.id = 'print-copies-label';
  let copies = 1;
  const copiesPill = createSegmented(MAX_COPIES, (index) => {
    copies = index + 1;
    copiesPill.select(index);
    refresh();
  });
  copiesPill.element.classList.add('print-copies');
  copiesPill.element.setAttribute('aria-labelledby', copiesText.id);
  copiesPill.options.forEach((option, i) => (option.textContent = String(i + 1)));
  copiesField.append(copiesText, copiesPill.element);

  const preview = document.createElement('div');
  preview.className = 'print-preview';
  preview.setAttribute('role', 'img');

  const tip = document.createElement('p');
  tip.className = 'print-tip';

  const go = document.createElement('button');
  go.type = 'button';
  go.className = 'print-go';
  go.innerHTML = icons.print;

  // Pinned to the dialog's foot: "Print" stays in reach while the preview scrolls.
  const footer = document.createElement('div');
  footer.className = 'print-footer';
  footer.append(tip, go);

  dialog.append(field, copiesField, preview, footer);

  let t: Strings | null = null;
  const sheetTitle = () => t!.printTitle(input.value.trim());

  function refresh(): void {
    if (!t) return;
    preview.replaceChildren(buildSheet(workshop.view().current.cells, sheetTitle(), copies));
    preview.setAttribute('aria-label', t.printPreview(sheetTitle()));
  }

  function print(): void {
    const chosen = input.value.trim();
    name.set(chosen);
    printRoot.replaceChildren(buildSheet(workshop.view().current.cells, sheetTitle(), copies));
    dialog.close();
    // Let the dialog leave the screen before the system dialog takes over.
    requestAnimationFrame(() => window.print());
  }

  input.addEventListener('input', () => {
    if (!t) return;
    const text = sheetTitle();
    preview.querySelectorAll('.print-title').forEach((el) => (el.textContent = text));
    preview.setAttribute('aria-label', t.printPreview(text));
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      print();
    }
  });
  go.addEventListener('click', print);
  window.addEventListener('afterprint', () => printRoot.replaceChildren());

  return {
    open() {
      input.value = name.get();
      copiesPill.select(copies - 1);
      refresh();
      dialog.showModal();
      // Not the text field: on a phone it would cover the preview with the keyboard.
      go.focus();
    },
    render(strings) {
      if (strings === t) return;
      t = strings;
      title.textContent = strings.print;
      close.setAttribute('aria-label', strings.close);
      fieldText.textContent = strings.printName;
      copiesText.textContent = strings.printCopies;
      tip.textContent = strings.printTip;
      go.setAttribute('aria-label', strings.print);
      if (dialog.open) refresh();
    },
  };
}
