import './styles.css';
import { createBoard } from './board';
import { attachGuides } from './guides';
import { isLang, resolveLanguage, strings, type Lang } from './i18n';
import { loadPrefs, savePrefs } from './prefs';
import { registerServiceWorker } from './pwa';
import { renderResult } from './result';
import { createStore } from './state';
import { createSumCard } from './sum';

/**
 * Temporary language switch until the menu exists:
 * `?lang=es` or `?lang=en` is remembered, `?lang=auto` returns to the device language.
 */
function initLanguage(): Lang {
  const param = new URLSearchParams(location.search).get('lang');
  const prefs = loadPrefs();
  if (param === 'auto') {
    delete prefs.lang;
    savePrefs(prefs);
  } else if (isLang(param)) {
    savePrefs({ ...prefs, lang: param });
  }
  const device = navigator.languages?.length ? navigator.languages : [navigator.language];
  return resolveLanguage(param, param === 'auto' ? undefined : prefs.lang, device);
}

const lang = initLanguage();
const t = strings[lang];
document.documentElement.lang = lang;
document.title = t.appTitle;

const resultEl = document.querySelector<HTMLElement>('#result')!;
const board = createBoard(document.querySelector<HTMLElement>('#board')!, t);
const store = createStore();
const renderSum = createSumCard(
  document.querySelector<HTMLButtonElement>('#sum-open')!,
  document.querySelector<HTMLElement>('#sum')!,
  document.querySelector<HTMLElement>('#sum-title')!,
  store,
  t,
);

function render(): void {
  const state = store.get();
  board.update(state);
  renderResult(resultEl, state, t);
  renderSum(state);
}

attachGuides(board, store);
store.subscribe(render);
render();

// Shown once, only after every essential file is cached. Tap or wait to dismiss.
const STATUS_DURATION_MS = 6000;
const statusEl = document.querySelector<HTMLElement>('#status')!;
statusEl.addEventListener('click', () => (statusEl.hidden = true));
registerServiceWorker(() => {
  statusEl.textContent = t.offlineReady;
  statusEl.hidden = false;
  setTimeout(() => (statusEl.hidden = true), STATUS_DURATION_MS);
});
