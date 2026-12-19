import { TABLE_SIZE } from './math';
import { applyPatch, diagonalQuestion, setMode, startTwins, type Mode, type State } from './state';

/**
 * Routes (GDD §2.4): the mode and the operation travel in the address, after
 * the hash, so a refresh keeps them and a link opens them. Everything after
 * `#` stays in the browser: no 404s on GitHub Pages and offline as usual.
 *
 *   #sum/7x6   mode and both guides      #sum/7x   only the row (7)
 *   #cover     mode only                 #sum/x6   only the column (6)
 *
 * Mode names are in English, so a link works in both languages. What a mode
 * builds or reveals (the sum's step, "Reveal", "Show") never travels: a link
 * always opens the question, never its answer.
 */
export interface Route {
  mode: Mode;
  /** 0: the guide is parked, as in the state. */
  row: number;
  col: number;
}

const MODES: readonly Mode[] = ['table', 'sum', 'cover', 'build', 'swap', 'twins', 'diagonal', 'paint'];

/** A factor as written in a route: 1..TABLE_SIZE, no leading zeros. Empty means parked. */
function readFactor(text: string): number | null {
  if (text === '') return 0;
  if (!/^[1-9]\d*$/.test(text)) return null;
  const value = Number(text);
  return value <= TABLE_SIZE ? value : null;
}

/**
 * Reads a hash ("#sum/7x6", with or without "#"). Returns null for anything
 * invalid or out of range: the caller then opens the plain table, silently.
 * An empty hash is the plain table.
 */
export function parseRoute(hash: string): Route | null {
  const text = hash.startsWith('#') ? hash.slice(1) : hash;
  if (text === '') return { mode: 'table', row: 0, col: 0 };
  const [name, cell, ...rest] = text.split('/');
  const mode = MODES.find((candidate) => candidate === name);
  if (!mode || rest.length) return null;
  if (cell === undefined) return { mode, row: 0, col: 0 };
  const parts = cell.split('x');
  if (parts.length !== 2) return null;
  const row = readFactor(parts[0]);
  const col = readFactor(parts[1]);
  if (row === null || col === null) return null;
  return { mode, row, col };
}

/**
 * Writes the route of a state: "" for the plain table without guides (a clean
 * address). Paint and Build put the guides away, so their route is the mode
 * alone: what is painted or built stays on the device.
 */
export function formatRoute(state: State): string {
  const { mode, row, col } = state;
  if (mode === 'table' && !row && !col) return '';
  if (mode === 'paint' || mode === 'build' || (!row && !col)) return `#${mode}`;
  return `#${mode}/${row || ''}x${col || ''}`;
}

/**
 * The patch that opens a route: the mode starts fresh, as when chosen in the
 * menu, with the route's guides. Twins only asks about a product found
 * exactly twice, so any other cell gets a random question; Diagonal accepts
 * any cell (a tap can ask about one) and draws a question without one.
 */
export function openRoute(state: State, route: Route, random: () => number = Math.random): Partial<State> {
  const patch: Partial<State> = { ...setMode(route.mode), row: route.row, col: route.col };
  const opened = applyPatch(state, patch);
  if (route.mode === 'twins') return { ...patch, ...startTwins(opened, random) };
  if (route.mode === 'diagonal' && !(route.row && route.col)) {
    return { ...patch, ...diagonalQuestion(opened, random) };
  }
  return patch;
}
