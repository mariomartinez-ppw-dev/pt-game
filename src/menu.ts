import type { Strings } from './i18n';
import { icons } from './icons';
import { setMode, type Mode, type State, type Store } from './state';

export interface Menu {
  render(state: State, t: Strings): void;
}

/** Workshop entries shown ahead of time: visible, not yet available. */
type Upcoming = 'paint' | 'print';
type Entry = Mode | Upcoming;

/**
 * The menu as data: three sections, in this order (GDD §1). Every section
 * is shown, even before its modes exist, so the whole plan can be seen.
 */
const SECTIONS: readonly { title: (t: Strings) => string; entries: readonly Entry[] }[] = [
  { title: (t) => t.sectionUnderstand, entries: ['table', 'sum', 'cover'] },
  { title: (t) => t.sectionCuriosities, entries: ['swap'] },
  { title: (t) => t.sectionWorkshop, entries: ['paint', 'print'] },
];

const UPCOMING: readonly Entry[] = ['paint', 'print'];
const isMode = (entry: Entry): entry is Mode => !UPCOMING.includes(entry);

function entryTexts(entry: Entry, t: Strings): { name: string; hint: string } {
  return {
    table: { name: t.modeTable, hint: t.modeTableHint },
    sum: { name: t.modeSum, hint: t.modeSumHint },
    cover: { name: t.modeCover, hint: t.modeCoverHint },
    swap: { name: t.modeSwap, hint: t.modeSwapHint },
    paint: { name: t.modePaint, hint: t.modePaintHint },
    print: { name: t.modePrint, hint: t.modePrintHint },
  }[entry];
}

interface Option {
  button: HTMLButtonElement;
  name: HTMLElement;
  hint: HTMLElement;
  soon: HTMLElement | null;
}

/**
 * The menu button (icon and current mode) and its dialog: one option per
 * mode, grouped in sections, one mode at a time. Choosing closes the dialog.
 */
export function createMenu(
  button: HTMLButtonElement,
  dialog: HTMLDialogElement,
  store: Store,
  onChoose: (mode: Mode) => void,
): Menu {
  button.innerHTML = `${icons.menu}<span class="menu-mode"></span>`;
  const buttonText = button.querySelector<HTMLElement>('.menu-mode')!;

  const head = document.createElement('div');
  head.className = 'sheet-head';
  const title = document.createElement('h2');
  title.id = 'menu-title';
  title.className = 'sheet-title';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'sheet-close';
  head.append(title, close);
  dialog.setAttribute('aria-labelledby', title.id);
  dialog.append(head);

  const options = new Map<Entry, Option>();
  const sectionTitles: HTMLElement[] = [];
  SECTIONS.forEach((section, index) => {
    const heading = document.createElement('h3');
    heading.id = `menu-section-${index}`;
    heading.className = 'menu-section';
    sectionTitles.push(heading);
    const list = document.createElement('ul');
    list.className = 'mode-list';
    list.setAttribute('aria-labelledby', heading.id);

    for (const entry of section.entries) {
      const item = document.createElement('li');
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'mode-option';
      option.innerHTML = `${icons[entry]}<span class="mode-text"><span class="mode-name"></span><span class="mode-hint"></span></span>`;
      let soon: HTMLElement | null = null;
      if (isMode(entry)) {
        option.addEventListener('click', () => {
          store.set(setMode(entry));
          dialog.close();
          onChoose(entry);
        });
      } else {
        option.disabled = true;
        soon = document.createElement('span');
        soon.className = 'mode-soon';
        option.append(soon);
      }
      item.append(option);
      list.append(item);
      options.set(entry, {
        button: option,
        name: option.querySelector<HTMLElement>('.mode-name')!,
        hint: option.querySelector<HTMLElement>('.mode-hint')!,
        soon,
      });
    }
    dialog.append(heading, list);
  });

  button.addEventListener('click', () => {
    dialog.showModal();
    // Start on the current mode, like a set of radio buttons.
    options.get(store.get().mode)?.button.focus();
  });
  close.addEventListener('click', () => dialog.close());
  closeOnBackdrop(dialog);

  return {
    render(state, t) {
      const current = entryTexts(state.mode, t).name;
      buttonText.textContent = current;
      button.setAttribute('aria-label', t.menuLabel(current));
      title.textContent = t.menu;
      close.textContent = t.close;
      SECTIONS.forEach((section, index) => (sectionTitles[index].textContent = section.title(t)));
      for (const [entry, option] of options) {
        const texts = entryTexts(entry, t);
        option.name.textContent = texts.name;
        option.hint.textContent = texts.hint;
        if (option.soon) option.soon.textContent = t.comingSoon;
        if (entry === state.mode) option.button.setAttribute('aria-current', 'true');
        else option.button.removeAttribute('aria-current');
      }
    },
  };
}

/** A tap on the dimmed area around a dialog closes it. */
export function closeOnBackdrop(dialog: HTMLDialogElement): void {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}
