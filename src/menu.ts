import type { Strings } from './i18n';
import { icons } from './icons';
import { MODES, setMode, type Mode, type State, type Store } from './state';

export interface Menu {
  render(state: State, t: Strings): void;
}

const MODE_ICONS: Record<Mode, string> = { table: icons.table, sum: icons.sum, cover: icons.cover };

function modeName(mode: Mode, t: Strings): string {
  return { table: t.modeTable, sum: t.modeSum, cover: t.modeCover }[mode];
}

function modeHint(mode: Mode, t: Strings): string {
  return { table: t.modeTableHint, sum: t.modeSumHint, cover: t.modeCoverHint }[mode];
}

/**
 * The menu button (icon and current mode) and its dialog: one option per
 * mode, one mode at a time. Choosing closes the dialog.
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

  const list = document.createElement('ul');
  list.className = 'mode-list';
  const options = new Map<Mode, { button: HTMLButtonElement; name: HTMLElement; hint: HTMLElement }>();
  for (const mode of MODES) {
    const item = document.createElement('li');
    const option = document.createElement('button');
    option.type = 'button';
    option.className = 'mode-option';
    option.innerHTML = `${MODE_ICONS[mode]}<span class="mode-text"><span class="mode-name"></span><span class="mode-hint"></span></span>`;
    option.addEventListener('click', () => {
      store.set(setMode(mode));
      dialog.close();
      onChoose(mode);
    });
    item.append(option);
    list.append(item);
    options.set(mode, {
      button: option,
      name: option.querySelector<HTMLElement>('.mode-name')!,
      hint: option.querySelector<HTMLElement>('.mode-hint')!,
    });
  }
  dialog.append(head, list);

  button.addEventListener('click', () => {
    dialog.showModal();
    // Start on the current mode, like a set of radio buttons.
    options.get(store.get().mode)?.button.focus();
  });
  close.addEventListener('click', () => dialog.close());
  closeOnBackdrop(dialog);

  return {
    render(state, t) {
      const current = modeName(state.mode, t);
      buttonText.textContent = current;
      button.setAttribute('aria-label', t.menuLabel(current));
      title.textContent = t.menu;
      close.textContent = t.close;
      for (const [mode, option] of options) {
        option.name.textContent = modeName(mode, t);
        option.hint.textContent = modeHint(mode, t);
        if (mode === state.mode) option.button.setAttribute('aria-current', 'true');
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
