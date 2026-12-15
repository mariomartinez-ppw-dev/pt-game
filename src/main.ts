import './styles.css';
import { createBoard } from './board';
import { attachGuides } from './guides';
import { isLang, resolveLanguage, strings, type Lang } from './i18n';
import { loadPrefs, savePrefs } from './prefs';
import { renderResult } from './result';
import { createStore } from './state';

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

function render(): void {
  const state = store.get();
  board.update(state);
  renderResult(resultEl, state, t);
}

attachGuides(board, store);
store.subscribe(render);
render();
