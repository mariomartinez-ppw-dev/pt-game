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
import { shareLink } from './share';
import { formatRoute, openRoute, parseRoute } from './route';
import { createSettings } from './settings';
import { deserializeBuild, serializeBuild } from './build';
import { createBuildPanel } from './buildPanel';
import { attachTileDrag } from './tileDrag';
import { createStore, initialState, startDiagonal, startTwins, type State } from './state';
import { createSumCard } from './sum';
import { createSwapPanel } from './swap';
import { createTwinsPanel } from './twins';
import { createFoldDialog } from './fold';
import { createDiagonalPanel } from './diagonal';
import { fadeIn } from './motion';
import { createWelcome, shouldWelcome } from './welcome';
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
// Build's single Free construction is the child's work too (GDD §3.5): it
// is kept on the device, apart from the rest of the state, which is not.
const BUILD_KEY = 'pt-game:build';
function loadBuild(): string | null {
  try {
    return localStorage.getItem(BUILD_KEY);
  } catch {
    return null;
  }
}
const store = createStore({ ...initialState, placed: deserializeBuild(loadBuild()) });
let savedPlaced = store.get().placed;
function saveBuild(state: State): void {
  if (state.placed === savedPlaced) return;
  savedPlaced = state.placed;
  try {
    localStorage.setItem(BUILD_KEY, serializeBuild(state.placed));
  } catch {
    // Storage unavailable (private mode, quota): the construction lasts until the app closes.
  }
}
const sum = createSumCard($('#sum'), $('#sum-title'), $('#sum-empty'), store);
const cover = createCoverPanel($('#cover'), store, () =>
  board.focusCell(store.get().row, store.get().col),
);
// A tile picked from the keyboard: on to the board, at the last cell if it
// is a hole, else at the first hole (in the times table, on its row).
const build = createBuildPanel($('#build'), store, board, () =>
  (
    board.element.querySelector<HTMLElement>('.cell[tabindex="0"][data-hole]') ??
    board.element.querySelector<HTMLElement>('.cell[data-hole]') ??
    board.element.querySelector<HTMLElement>('.cell[tabindex="0"]')
  )?.focus(),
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
  () => share(),
  () => {
    app.hidden = true;
    welcome.show(true);
  },
  () => settings.open(),
);

const app = $('.app');
const welcomeEl = $('#welcome');
const welcome = createWelcome(welcomeEl, (fromMenu) => {
  if (!fromMenu) {
    prefs.welcomed = true;
    savePrefs(prefs);
  }
  app.hidden = false;
  fadeIn(app);
  // The offline note arrived while the welcome was up: shown now, once.
  if (offlinePending) {
    offlinePending = false;
    showStatus(t.offlineReady);
  }
  // Back from "About": everything is as it was, with focus on the menu button.
  if (fromMenu) menuButton.focus();
});

function render(): void {
  const state = store.get();
  const drawing = state.mode === 'paint' ? workshop.view() : null;
  board.update(state, t, drawing && { cells: drawing.current.cells, tool: drawing.tool, mirror: drawing.mirror });
  // Paint has no operation to show: the strip stays empty (the swatch shows the tool).
  // Build shows none either: the strip says what a tap on the board will do.
  const building = state.mode === 'build';
  const status = drawing
    ? ''
    : building
      ? state.aim
        ? t.factors(state.aim.row, state.aim.col)
        : state.picked
          ? t.buildPlace(state.picked)
          : state.buildKind === 'row' && state.buildRow === null ? t.buildChooseRow : t.buildHint
      : undefined;
  renderResult(resultEl, state, t, status);
  sum.render(state, t);
  cover.render(state, t);
  build.render(state, t);
  swap.render(state, t);
  twins.render(state, t);
  diagonal.render(state, t);
  paint.render(state, t);
  gallery.render(t);
  printDialog.render(t);
  foldDialog.render(t);
  menu.render(state, t);
  settings.render(t, langChoice);
  welcome.render(t);
}

// Routes (GDD §2.4): the address follows the mode and the guides. Changing
// mode adds a history entry, so "back" returns to the previous mode; moving
// the guides only rewrites the address. A roll in progress is not written:
// only where it stops. The installed app opens at its start URL, without a
// route, so it always starts in the plain table.
let routedMode = store.get().mode;
let followingAddress = false;

function writeRoute(state: State): void {
  if (state.rolling) return;
  const route = formatRoute(state);
  const changedMode = state.mode !== routedMode;
  routedMode = state.mode;
  if (route === location.hash) return;
  const url = route || location.pathname + location.search;
  if (changedMode && !followingAddress) history.pushState(null, '', url);
  else history.replaceState(null, '', url);
}

/** Opens the address's route; an invalid one opens the plain table and is cleaned up. */
function followAddress(): void {
  // Back, forward or a new link while the welcome is up: show where it leads.
  if (!welcomeEl.hidden) {
    welcome.dismiss();
    app.hidden = false;
  }
  const state = store.get();
  if (location.hash === formatRoute(state)) return;
  const route = parseRoute(location.hash) ?? { mode: 'table' as const, row: 0, col: 0 };
  followingAddress = true;
  store.set(openRoute(state, route));
  writeRoute(store.get());
  followingAddress = false;
}

applyLanguage();
attachGuides(board, store);
attachBrush(board, store, workshop);
attachTileDrag(build.tray, board, store, build.carry);
followAddress();
store.subscribe(render);
store.subscribe(writeRoute);
store.subscribe(saveBuild);
workshop.subscribe(render);
window.addEventListener('popstate', followAddress);
window.addEventListener('hashchange', followAddress);
render();
const standalone =
  matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
if (shouldWelcome(prefs.welcomed === true, location.hash, standalone)) {
  welcome.show(false);
} else {
  app.hidden = false;
}

// Brief notes in the empty space below the board. Tap or wait to dismiss.
const STATUS_DURATION_MS = 6000;
const statusEl = $('#status');
let statusTimer: ReturnType<typeof setTimeout> | undefined;
statusEl.addEventListener('click', () => (statusEl.hidden = true));

function showStatus(text: string, failed = false): void {
  clearTimeout(statusTimer);
  // Centered on the side column (the whole width in portrait, the right
  // column in landscape) and above the mode's panel, if one is open: the note
  // never covers the board or the panel's buttons.
  const side = $('.explain').getBoundingClientRect();
  const panel = [...document.querySelectorAll<HTMLElement>('.explain > section')].find(
    (el) => !el.hidden && el.offsetHeight > 0,
  );
  const above = panel ? window.innerHeight - panel.getBoundingClientRect().top : 0;
  statusEl.style.setProperty('--status-x', side.width ? `${side.left + side.width / 2}px` : '50%');
  statusEl.style.setProperty('--status-above', `${Math.max(0, above)}px`);
  statusEl.toggleAttribute('data-failed', failed);
  statusEl.hidden = false;
  statusEl.textContent = text;
  statusTimer = setTimeout(() => (statusEl.hidden = true), STATUS_DURATION_MS);
}

// "Share" in the menu: the link of what is on screen, route included (GDD §2.4).
async function share(): Promise<void> {
  const outcome = await shareLink(t.appTitle, location.href, navigator);
  if (outcome === 'copied') showStatus(t.linkCopied);
  if (outcome === 'failed') showStatus(t.shareFailed, true);
}

// Shown once, only after every essential file is cached. The note lives in
// the app: if the welcome is up, it waits until the child enters.
let offlinePending = false;
registerServiceWorker(() => {
  if (welcomeEl.hidden) showStatus(t.offlineReady);
  else offlinePending = true;
});
