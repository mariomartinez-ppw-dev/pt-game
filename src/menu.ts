import type { Strings } from './i18n';
import { icons } from './icons';
import { createSheetHead } from './sheet';
import { setMode, type Mode, type State, type Store } from './state';

export interface Menu {
  render(state: State, t: Strings): void;
}

/**
 * The menu as data: three sections, in this order (GDD §1). The workshop
 * has a single mode, Paint: printing is a button of its panel (GDD §5).
 */
const SECTIONS: readonly { title: (t: Strings) => string; entries: readonly Mode[] }[] = [
  { title: (t) => t.sectionUnderstand, entries: ['table', 'sum', 'cover', 'build'] },
  { title: (t) => t.sectionCuriosities, entries: ['swap', 'twins', 'diagonal'] },
  { title: (t) => t.sectionWorkshop, entries: ['paint'] },
];

function entryTexts(entry: Mode, t: Strings): { name: string; hint: string } {
  return {
    table: { name: t.modeTable, hint: t.modeTableHint },
    sum: { name: t.modeSum, hint: t.modeSumHint },
    cover: { name: t.modeCover, hint: t.modeCoverHint },
    build: { name: t.modeBuild, hint: t.modeBuildHint },
    swap: { name: t.modeSwap, hint: t.modeSwapHint },
    twins: { name: t.modeTwins, hint: t.modeTwinsHint },
    diagonal: { name: t.modeDiagonal, hint: t.modeDiagonalHint },
    paint: { name: t.modePaint, hint: t.modePaintHint },
  }[entry];
}

interface Option {
  button: HTMLButtonElement;
  name: HTMLElement;
  hint: HTMLElement;
}

/**
 * The current mode's name (left of the strip), the menu button (right) and
 * its dialog: one option per
 * mode, grouped in sections, one mode at a time. Choosing closes the dialog.
 * After a separator, one centered row of round icon buttons: Share (the link
 * of what is on screen), About (the welcome screen again) and Settings,
 * always the last. Neither is a mode, so
 * they do not look like one; each carries its accessible name.
 */
export function createMenu(
  modeLabel: HTMLElement,
  button: HTMLButtonElement,
  dialog: HTMLDialogElement,
  store: Store,
  onChoose: (mode: Mode) => void,
  onShare: () => void,
  onAbout: () => void,
  onSettings: () => void,
): Menu {
  button.innerHTML = icons.menu;

  // The title only names the dialog for assistive technology: the menu is
  // recognizable without it.
  const { title, close } = createSheetHead(dialog, 'menu-title');
  title.classList.add('visually-hidden');

  const options = new Map<Mode, Option>();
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
      option.addEventListener('click', () => {
        store.set(setMode(entry));
        dialog.close();
        onChoose(entry);
      });
      item.append(option);
      list.append(item);
      options.set(entry, {
        button: option,
        name: option.querySelector<HTMLElement>('.mode-name')!,
        hint: option.querySelector<HTMLElement>('.mode-hint')!,
      });
    }
    dialog.append(heading, list);
  });

  const separator = document.createElement('hr');
  separator.className = 'menu-separator';
  const tool = (icon: string, action: () => void): HTMLButtonElement => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'menu-tool';
    button.innerHTML = icon;
    button.addEventListener('click', () => {
      dialog.close();
      action();
    });
    return button;
  };
  const share = tool(icons.share, onShare);
  const about = tool(icons.about, onAbout);
  const settings = tool(icons.settings, onSettings);
  const tools = document.createElement('div');
  tools.className = 'menu-tools';
  tools.append(share, about, settings);
  dialog.append(separator, tools);

  button.addEventListener('click', () => {
    dialog.showModal();
    // Start on the current mode, like a set of radio buttons.
    options.get(store.get().mode)?.button.focus();
  });

  return {
    render(state, t) {
      const current = entryTexts(state.mode, t).name;
      modeLabel.textContent = current;
      button.setAttribute('aria-label', t.menuLabel(current));
      title.textContent = t.menu;
      close.setAttribute('aria-label', t.close);
      share.setAttribute('aria-label', t.share);
      about.setAttribute('aria-label', t.about);
      settings.setAttribute('aria-label', t.settings);
      SECTIONS.forEach((section, index) => (sectionTitles[index].textContent = section.title(t)));
      for (const [entry, option] of options) {
        const texts = entryTexts(entry, t);
        option.name.textContent = texts.name;
        option.hint.textContent = texts.hint;
        if (entry === state.mode) option.button.setAttribute('aria-current', 'true');
        else option.button.removeAttribute('aria-current');
      }
    },
  };
}
