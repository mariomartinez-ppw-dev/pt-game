import { LANGUAGE_NAMES, type LangChoice, type Strings } from './i18n';
import { icons } from './icons';
import { closeOnBackdrop } from './menu';

export interface Settings {
  render(t: Strings, choice: LangChoice): void;
}

const CHOICES: readonly LangChoice[] = ['es', 'en', 'auto'];

/**
 * The gear button and its dialog. For now it only holds the language,
 * which applies at once, without reloading.
 */
export function createSettings(
  button: HTMLButtonElement,
  dialog: HTMLDialogElement,
  onLanguage: (choice: LangChoice) => void,
): Settings {
  button.innerHTML = icons.settings;

  const head = document.createElement('div');
  head.className = 'sheet-head';
  const title = document.createElement('h2');
  title.id = 'settings-title';
  title.className = 'sheet-title';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'sheet-close';
  head.append(title, close);
  dialog.setAttribute('aria-labelledby', title.id);

  const fieldset = document.createElement('fieldset');
  fieldset.className = 'choice-group';
  const legend = document.createElement('legend');
  fieldset.append(legend);
  const inputs = new Map<LangChoice, { input: HTMLInputElement; text: HTMLElement }>();
  for (const choice of CHOICES) {
    const label = document.createElement('label');
    label.className = 'choice';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'language';
    input.value = choice;
    input.addEventListener('change', () => onLanguage(choice));
    const text = document.createElement('span');
    if (choice !== 'auto') {
      text.textContent = LANGUAGE_NAMES[choice];
      text.lang = choice;
    }
    label.append(input, text);
    fieldset.append(label);
    inputs.set(choice, { input, text });
  }
  dialog.append(head, fieldset);

  button.addEventListener('click', () => dialog.showModal());
  close.addEventListener('click', () => dialog.close());
  closeOnBackdrop(dialog);

  return {
    render(t, choice) {
      button.setAttribute('aria-label', t.settings);
      title.textContent = t.settings;
      close.textContent = t.close;
      legend.textContent = t.language;
      inputs.get('auto')!.text.textContent = t.languageAuto;
      for (const [value, { input }] of inputs) input.checked = value === choice;
    },
  };
}
