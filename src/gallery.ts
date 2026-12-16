import type { Strings } from './i18n';
import { icons } from './icons';
import { createSheetHead } from './sheet';
import type { Cells, Drawing, Workshop } from './workshop';

export interface Gallery {
  open(): void;
  render(t: Strings): void;
}

/** A drawing in small: only its colors, 10 × 10, no numbers. Decorative. */
export function thumbnail(cells: Cells): HTMLElement {
  const thumb = document.createElement('div');
  thumb.className = 'thumb';
  thumb.setAttribute('aria-hidden', 'true');
  for (const color of cells) {
    const square = document.createElement('span');
    if (color) square.dataset.paint = String(color);
    thumb.append(square);
  }
  return thumb;
}

function iconButton(className: string, icon: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.innerHTML = icon;
  return button;
}

/**
 * "My tables" (GDD §5.2): a dialog with "New table" first, then the child's
 * drawings, newest first, as thumbnails without names. Tapping one opens it;
 * under each one, "Duplicate" (the copy opens) and "Delete" (asks first).
 * The open drawing has the same border as the current mode in the menu.
 */
export function createGallery(
  dialog: HTMLDialogElement,
  confirm: HTMLDialogElement,
  workshop: Workshop,
): Gallery {
  const { title, close } = createSheetHead(dialog, 'gallery-title');
  const list = document.createElement('ul');
  list.className = 'gallery-list';
  dialog.append(list);

  const confirmHead = createSheetHead(confirm, 'delete-title');
  const confirmThumb = document.createElement('div');
  confirmThumb.className = 'confirm-thumb';
  const warning = document.createElement('p');
  warning.className = 'confirm-text';
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'confirm-cancel';
  cancel.addEventListener('click', () => confirm.close());
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'confirm-delete';
  const confirmActions = document.createElement('div');
  confirmActions.className = 'confirm-actions';
  confirmActions.append(cancel, remove);
  confirm.append(confirmThumb, warning, confirmActions);

  let t: Strings | null = null;
  /** The drawing waiting for "Delete" to be confirmed. */
  let pending: Drawing | null = null;

  remove.addEventListener('click', () => {
    if (pending) workshop.remove(pending.id);
    pending = null;
    confirm.close();
  });
  confirm.addEventListener('close', () => {
    pending = null;
    // Back in the gallery: the focus goes to a place that still exists.
    if (dialog.open) list.querySelector<HTMLElement>('button')?.focus();
  });

  function askToRemove(drawing: Drawing): void {
    pending = drawing;
    confirmThumb.replaceChildren(thumbnail(drawing.cells));
    confirm.showModal();
    cancel.focus();
  }

  function build(): void {
    if (!t) return;
    const strings = t;
    const { current, gallery } = workshop.view();

    const create = iconButton('gallery-new', icons.plus);
    const label = document.createElement('span');
    label.textContent = strings.newTable;
    create.append(label);
    create.addEventListener('click', () => {
      workshop.create();
      dialog.close();
    });
    const first = document.createElement('li');
    first.append(create);
    const items = [first];

    gallery.forEach((drawing, index) => {
      const n = index + 1;
      const item = document.createElement('li');
      item.className = 'gallery-item';
      const open = document.createElement('button');
      open.type = 'button';
      open.className = 'gallery-open';
      open.setAttribute('aria-label', strings.tableNumber(n, gallery.length));
      if (drawing.id === current.id) open.setAttribute('aria-current', 'true');
      open.append(thumbnail(drawing.cells));
      open.addEventListener('click', () => {
        workshop.open(drawing.id);
        dialog.close();
      });

      const copy = iconButton('gallery-action', icons.copy);
      copy.setAttribute('aria-label', strings.duplicateTable(n));
      copy.addEventListener('click', () => {
        workshop.duplicate(drawing.id);
        dialog.close();
      });
      const trash = iconButton('gallery-action', icons.trash);
      trash.setAttribute('aria-label', strings.deleteTable(n));
      trash.addEventListener('click', () => askToRemove(drawing));

      const actions = document.createElement('div');
      actions.className = 'gallery-actions';
      actions.append(copy, trash);
      item.append(open, actions);
      items.push(item);
    });
    list.replaceChildren(...items);
  }

  workshop.subscribe(() => {
    if (dialog.open) build();
  });

  return {
    open() {
      build();
      dialog.showModal();
      // Start on the open drawing, or on "New table" when it is not saved yet.
      const focus = list.querySelector<HTMLElement>('[aria-current]') ?? list.querySelector<HTMLElement>('button');
      focus?.focus();
    },
    render(strings) {
      if (strings === t) return;
      t = strings;
      title.textContent = strings.myTables;
      close.setAttribute('aria-label', strings.close);
      confirmHead.title.textContent = strings.deleteQuestion;
      confirmHead.close.setAttribute('aria-label', strings.close);
      warning.textContent = strings.deleteWarning;
      cancel.textContent = strings.cancel;
      remove.textContent = strings.delete;
      if (dialog.open) build();
    },
  };
}
