import { LANGUAGE_NAMES, type LangChoice, type Strings } from './i18n';
import { createSheetHead } from './sheet';

export interface Settings {
  open(): void;
  render(t: Strings, choice: LangChoice): void;
}

const CHOICES: readonly LangChoice[] = ['es', 'en', 'auto'];

/**
 * The settings dialog, opened from the last entry of the menu. For now it
 * only holds the language, which applies at once, without reloading.
 */
export function createSettings(
  dialog: HTMLDialogElement,
  onLanguage: (choice: LangChoice) => void,
): Settings {
  const { title, close } = createSheetHead(dialog, 'settings-title');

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
  dialog.append(fieldset);

  return {
    open() {
      dialog.showModal();
      // Start on the chosen language, like a set of radio buttons.
      fieldset.querySelector<HTMLInputElement>('input:checked')?.focus();
    },
    render(t, choice) {
      title.textContent = t.settings;
      close.setAttribute('aria-label', t.close);
      legend.textContent = t.language;
      inputs.get('auto')!.text.textContent = t.languageAuto;
      for (const [value, { input }] of inputs) input.checked = value === choice;
    },
  };
}
