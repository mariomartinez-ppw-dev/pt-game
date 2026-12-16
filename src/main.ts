import './styles.css';
import { createBoard } from './board';
import { createCoverPanel } from './cover';
import { attachGuides } from './guides';
import { resolveLanguage, strings, type LangChoice, type Strings } from './i18n';
import { createMenu } from './menu';
import { loadPrefs, savePrefs } from './prefs';
import { registerServiceWorker } from './pwa';
import { renderResult } from './result';
import { createSettings } from './settings';
import { createStore } from './state';
import { createSumCard } from './sum';
import { createSwapPanel } from './swap';

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

// Language: the choice from settings ('auto' follows the device). Only the
// choice is remembered; the app always starts in the plain table.
let langChoice: LangChoice = loadPrefs().lang ?? 'auto';
let t: Strings = strings.es;

function applyLanguage(): void {
  const device = navigator.languages?.length ? navigator.languages : [navigator.language];
  const lang = resolveLanguage(langChoice === 'auto' ? undefined : langChoice, device);
  t = strings[lang];
  document.documentElement.lang = lang;
  document.title = t.appTitle;
}

const menuButton = $<HTMLButtonElement>('#menu-open');
const resultEl = $('#result');
const board = createBoard($('#board'));
const store = createStore();
const sum = createSumCard($('#sum'), $('#sum-title'), $('#sum-empty'), store);
const cover = createCoverPanel($('#cover'), store, () =>
  board.focusCell(store.get().row, store.get().col),
);
const swap = createSwapPanel($('#swap'));
const settings = createSettings($<HTMLDialogElement>('#settings'), (choice) => {
  langChoice = choice;
  savePrefs(choice === 'auto' ? {} : { lang: choice });
  applyLanguage();
  render();
});
const menu = createMenu(
  $('#mode-name'),
  menuButton,
  $<HTMLDialogElement>('#menu'),
  store,
  (mode) => {
    const { row, col, sum: added } = store.get();
    if (mode === 'sum' && added !== null) sum.focus();
    if (mode === 'cover' && row && col) cover.focus();
  },
  () => settings.open(),
);

function render(): void {
  const state = store.get();
  board.update(state, t);
  renderResult(resultEl, state, t);
  sum.render(state, t);
  cover.render(state, t);
  swap.render(state, t);
  menu.render(state, t);
  settings.render(t, langChoice);
}

applyLanguage();
attachGuides(board, store);
store.subscribe(render);
render();

// Shown once, only after every essential file is cached. Tap or wait to dismiss.
const STATUS_DURATION_MS = 6000;
const statusEl = $('#status');
statusEl.addEventListener('click', () => (statusEl.hidden = true));
registerServiceWorker(() => {
  statusEl.textContent = t.offlineReady;
  statusEl.hidden = false;
  setTimeout(() => (statusEl.hidden = true), STATUS_DURATION_MS);
});
