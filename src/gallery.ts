import type { Strings } from './i18n';
import { icons } from './icons';
import { prefersReducedMotion } from './motion';
import { createSheetHead } from './sheet';
import type { Cells, Workshop } from './workshop';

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

function button(className: string, content: string): HTMLButtonElement {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = className;
  el.innerHTML = content;
  return el;
}

/**
 * "My tables" (GDD §5.2): a dialog with "New table" first, then the child's
 * drawings, newest first, as thumbnails without names. Tapping one opens it.
 *
 * "Duplicate" (the copy opens) and "Delete" sit side by side on the card's
 * top right, as bare icons that do not hide the drawing. Delete asks in place,
 * without a second dialog: a red "Delete" appears in the middle of the card
 * and a "✕" right where the trash was, so a quick double tap cancels instead
 * of deleting. Any other tap in the dialog (the thumbnail too) or Escape
 * cancels. Only one card asks at a time, and nothing cancels on its own.
 */
export function createGallery(dialog: HTMLDialogElement, workshop: Workshop): Gallery {
  const { title, close } = createSheetHead(dialog, 'gallery-title');
  const list = document.createElement('ul');
  list.className = 'gallery-list';
  dialog.append(list);

  let t: Strings | null = null;
  /** The drawing whose card is asking "Delete?", if any. */
  let confirming: string | null = null;

  function ask(id: string | null): void {
    confirming = id;
    build();
    // The keyboard lands on "Cancel": pressing Enter twice never deletes.
    if (id) list.querySelector<HTMLElement>('[data-confirming] .gallery-cancel')?.focus();
  }

  function cancel(): void {
    const id = confirming;
    ask(null);
    list.querySelector<HTMLElement>(`[data-id="${id}"] .gallery-trash`)?.focus();
  }

  async function remove(item: HTMLElement, id: string): Promise<void> {
    if (!prefersReducedMotion()) {
      await item.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(0.95)' }], {
        duration: 160,
        easing: 'ease-in',
        fill: 'forwards',
      }).finished;
    }
    const index = [...list.children].indexOf(item);
    confirming = null;
    workshop.remove(id);
    // Focus on the card that took its place, or the one before, or "New table".
    const items = list.querySelectorAll<HTMLElement>('li');
    const next = items[Math.min(index, items.length - 1)];
    next?.querySelector<HTMLElement>('.gallery-open, .gallery-new')?.focus();
  }

  // While a card asks, a tap anywhere else only cancels: it does not open a
  // table or close the dialog. Another card's trash moves the question there.
  dialog.addEventListener(
    'click',
    (event) => {
      if (!confirming) return;
      const target = (event.target as Element).closest('button');
      if (target?.matches('.gallery-confirm, .gallery-cancel, .gallery-trash')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      cancel();
    },
    true,
  );
  // Escape cancels the question first, and only then closes the dialog.
  dialog.addEventListener('cancel', (event) => {
    if (!confirming) return;
    event.preventDefault();
    cancel();
  });
  dialog.addEventListener('close', () => (confirming = null));

  function build(): void {
    if (!t) return;
    const strings = t;
    const { current, gallery } = workshop.view();

    const create = button('gallery-new', icons.plus);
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
      item.dataset.id = drawing.id;
      const asking = drawing.id === confirming;
      item.toggleAttribute('data-confirming', asking);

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

      const actions = document.createElement('div');
      actions.className = 'gallery-actions';
      item.append(open, actions);
      if (asking) {
        const no = button('gallery-action gallery-cancel', icons.close);
        no.setAttribute('aria-label', strings.cancel);
        no.addEventListener('click', cancel);
        actions.append(no);
        // In the middle of the card, away from the trash's place.
        const confirm = button('gallery-confirm', '');
        confirm.textContent = strings.delete;
        confirm.setAttribute('aria-label', strings.deleteTable(n));
        confirm.addEventListener('click', () => void remove(item, drawing.id));
        item.append(confirm);
      } else {
        const copy = button('gallery-action', icons.copy);
        copy.setAttribute('aria-label', strings.duplicateTable(n));
        copy.addEventListener('click', () => {
          workshop.duplicate(drawing.id);
          dialog.close();
        });
        const trash = button('gallery-action gallery-trash', icons.trash);
        trash.setAttribute('aria-label', strings.deleteTable(n));
        trash.addEventListener('click', () => ask(drawing.id));
        actions.append(copy, trash);
      }
      items.push(item);
    });
    list.replaceChildren(...items);
  }

  workshop.subscribe(() => {
    if (dialog.open) build();
  });

  return {
    open() {
      confirming = null;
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
      if (dialog.open) build();
    },
  };
}
