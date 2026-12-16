import './styles.css';
import { createBoard } from './board';
import { attachBrush } from './brush';
import { createCoverPanel } from './cover';
import { createGallery } from './gallery';
import { attachGuides } from './guides';
import { resolveLanguage, strings, type LangChoice, type Strings } from './i18n';
import { createMenu } from './menu';
import { createPaintPanel } from './paint';
import { createPrintDialog } from './print';
import { loadPrefs, savePrefs } from './prefs';
import { registerServiceWorker } from './pwa';
import { renderResult } from './result';
import { createSettings } from './settings';
import { createStore, startDiagonal, startTwins } from './state';
import { createSumCard } from './sum';
import { createSwapPanel } from './swap';
import { createTwinsPanel } from './twins';
import { createFoldDialog } from './fold';
import { createDiagonalPanel } from './diagonal';
import { createWorkshop } from './workshop';

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

// The workshop's drawings are the child's work: unlike exploration, they are
// kept on the device (GDD §5.2). They never leave it.
const DRAWINGS_KEY = 'pt-game:drawings';
const workshop = createWorkshop({
  load() {
    try {
      return localStorage.getItem(DRAWINGS_KEY);
    } catch {
      return null;
    }
  },
  save(text) {
    try {
      localStorage.setItem(DRAWINGS_KEY, text);
    } catch {
      // Storage unavailable (private mode, quota): drawings last until the app closes.
    }
  },
});

// Preferences: the language choice from settings ('auto' follows the device)
// and the name for the printed title. The app always starts in the plain table.
const prefs = loadPrefs();
let langChoice: LangChoice = prefs.lang ?? 'auto';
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
const diagonal = createDiagonalPanel($('#diagonal'), store);
const foldDialog = createFoldDialog($<HTMLDialogElement>('#fold'), $('#print-root'));
const twins = createTwinsPanel($('#twins'), store, () => foldDialog.open(store.get().row, store.get().col));
const gallery = createGallery($<HTMLDialogElement>('#gallery'), workshop);
const printDialog = createPrintDialog($<HTMLDialogElement>('#print'), $('#print-root'), workshop, {
  get: () => prefs.printName ?? '',
  set(name) {
    if (name) prefs.printName = name;
    else delete prefs.printName;
    savePrefs(prefs);
  },
});
const paint = createPaintPanel($('#paint'), workshop, () => gallery.open(), () => printDialog.open());
const settings = createSettings($<HTMLDialogElement>('#settings'), (choice) => {
  langChoice = choice;
  if (choice === 'auto') delete prefs.lang;
  else prefs.lang = choice;
  savePrefs(prefs);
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
    if (mode === 'twins') {
      store.set(startTwins(store.get()));
      twins.focus();
    }
    if (mode === 'diagonal') {
      store.set(startDiagonal(store.get()));
      diagonal.focus();
    }
  },
  () => settings.open(),
);

function render(): void {
  const state = store.get();
  const drawing = state.mode === 'paint' ? workshop.view() : null;
  board.update(state, t, drawing && { cells: drawing.current.cells, tool: drawing.tool, mirror: drawing.mirror });
  // Paint has no operation to show: the strip stays empty (the swatch shows the tool).
  renderResult(resultEl, state, t, drawing ? '' : undefined);
  sum.render(state, t);
  cover.render(state, t);
  swap.render(state, t);
  twins.render(state, t);
  diagonal.render(state, t);
  paint.render(state, t);
  gallery.render(t);
  printDialog.render(t);
  foldDialog.render(t);
  menu.render(state, t);
  settings.render(t, langChoice);
}

applyLanguage();
attachGuides(board, store);
attachBrush(board, store, workshop);
store.subscribe(render);
workshop.subscribe(render);
render();
document.querySelector<HTMLElement>('.app')!.hidden = false;

// Shown once, only after every essential file is cached. Tap or wait to dismiss.
const STATUS_DURATION_MS = 6000;
const statusEl = $('#status');
statusEl.addEventListener('click', () => (statusEl.hidden = true));
registerServiceWorker(() => {
  statusEl.textContent = t.offlineReady;
  statusEl.hidden = false;
  setTimeout(() => (statusEl.hidden = true), STATUS_DURATION_MS);
});
