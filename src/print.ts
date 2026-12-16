import type { Strings } from './i18n';
import { factors } from './math';
import { NAME_MAX } from './prefs';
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

/**
 * The printed sheet (GDD §5.3): the title and the table, large, with the
 * child's colors and every product. Its sizes are fractions of its container
 * (cqw), so the same sheet is the preview in the dialog and the page on paper.
 */
export function buildSheet(cells: Cells, title: string): HTMLElement {
  const page = document.createElement('div');
  page.className = 'print-page';
  make('h1', 'print-title', page, title);
  const table = make('div', 'print-table', page);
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
  return page;
}

/**
 * "Print", from the Paint panel: a dialog to prepare the sheet, never a print
 * of the screen. The name for the title (optional, remembered on the device
 * once printed), a preview of the real sheet, and "Print", which opens the
 * system's print dialog (where it can also be saved as PDF).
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

  const preview = document.createElement('div');
  preview.className = 'print-preview';
  preview.setAttribute('role', 'img');

  const tip = document.createElement('p');
  tip.className = 'print-tip';

  const go = document.createElement('button');
  go.type = 'button';
  go.className = 'print-go';

  dialog.append(field, preview, tip, go);

  let t: Strings | null = null;
  const sheetTitle = () => t!.printTitle(input.value.trim());

  function refresh(): void {
    if (!t) return;
    preview.replaceChildren(buildSheet(workshop.view().current.cells, sheetTitle()));
    preview.setAttribute('aria-label', t.printPreview(sheetTitle()));
  }

  function print(): void {
    const chosen = input.value.trim();
    name.set(chosen);
    printRoot.replaceChildren(buildSheet(workshop.view().current.cells, sheetTitle()));
    dialog.close();
    // Let the dialog leave the screen before the system dialog takes over.
    requestAnimationFrame(() => window.print());
  }

  input.addEventListener('input', () => {
    if (!t) return;
    const text = sheetTitle();
    preview.querySelector('.print-title')!.textContent = text;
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
      tip.textContent = strings.printTip;
      go.textContent = strings.print;
      if (dialog.open) refresh();
    },
  };
}
