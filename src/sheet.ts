import { icons } from './icons';

/**
 * Shared parts of every dialog (sheet). Convention: a dialog closes with an
 * × button in its header (its name comes from `t.close`), with Escape, or
 * with a tap on the dimmed area around it.
 */
export interface SheetHead {
  title: HTMLElement;
  close: HTMLButtonElement;
}

/** Adds the header (title and × button) to the dialog and wires closing. */
export function createSheetHead(dialog: HTMLDialogElement, titleId: string): SheetHead {
  const head = document.createElement('div');
  head.className = 'sheet-head';
  const title = document.createElement('h2');
  title.id = titleId;
  title.className = 'sheet-title';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'sheet-close';
  close.innerHTML = icons.close;
  head.append(title, close);
  dialog.setAttribute('aria-labelledby', title.id);
  dialog.prepend(head);

  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  return { title, close };
}
