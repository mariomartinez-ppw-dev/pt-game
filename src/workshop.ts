import { TABLE_SIZE } from './math';

/**
 * The workshop's drawings (GDD §5): the child paints the table's cells and
 * keeps the results in "My tables". Unlike exploration, drawings are saved
 * on the device: they are the child's work. They never leave it.
 *
 * A drawing is one color index per data cell, row by row:
 * 0 is unpainted, 1..PAINT_COLORS.length is a color of the palette.
 */

/** The fixed palette, in order. Names are keys for texts and CSS, not UI text. */
export const PAINT_COLORS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'brown'] as const;

/** What the finger does: 0 erases, 1..8 paints with that color. */
export type Tool = number;
export const ERASER: Tool = 0;

export const CELL_COUNT = TABLE_SIZE * TABLE_SIZE;

export type Cells = readonly number[];

export interface Drawing {
  id: string;
  cells: Cells;
  /** Last time it was painted (ms): the gallery shows the newest first. */
  updated: number;
}

/** Position of a data cell (1-based factors) in a drawing's cells. */
export const cellIndex = (row: number, col: number): number => (row - 1) * TABLE_SIZE + (col - 1);

export const emptyCells = (): Cells => Array.from({ length: CELL_COUNT }, () => 0);

export const isBlank = (cells: Cells): boolean => cells.every((color) => color === 0);

/** Every cell of a row: what tapping its header paints. */
export const rowTargets = (row: number): number[] =>
  Array.from({ length: TABLE_SIZE }, (_, i) => cellIndex(row, i + 1));

/** Every cell of a column: what tapping its header paints. */
export const colTargets = (col: number): number[] =>
  Array.from({ length: TABLE_SIZE }, (_, i) => cellIndex(i + 1, col));

/** The whole table: what tapping the corner paints. */
export const allTargets = (): number[] => Array.from({ length: CELL_COUNT }, (_, i) => i);

/**
 * Mirror mode (GDD §5.1): every target plus its reflection across the
 * vertical axis between columns 5 and 6 (column c pairs with 11 − c).
 * It reflects both ways, so the child can start on either side.
 */
export function mirrorTargets(targets: readonly number[]): number[] {
  const all = new Set(targets);
  for (const index of targets) {
    const row = Math.floor(index / TABLE_SIZE);
    const col = index % TABLE_SIZE;
    all.add(row * TABLE_SIZE + (TABLE_SIZE - 1 - col));
  }
  return [...all];
}

/** The cells with `targets` painted with `tool` (the eraser clears them). */
export function paintCells(cells: Cells, targets: readonly number[], tool: Tool): Cells {
  const next = [...cells];
  for (const index of targets) {
    if (index >= 0 && index < CELL_COUNT) next[index] = tool;
  }
  return next;
}

export const sameCells = (a: Cells, b: Cells): boolean => a.every((color, i) => color === b[i]);

/**
 * Cells crossed by a straight line from one cell to another, both included.
 * A fast finger skips cells between two pointer events; this fills the gap.
 */
export function cellsBetween(
  from: { row: number; col: number },
  to: { row: number; col: number },
): { row: number; col: number }[] {
  const steps = Math.max(Math.abs(to.row - from.row), Math.abs(to.col - from.col));
  const line: { row: number; col: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const f = steps ? i / steps : 0;
    line.push({
      row: Math.round(from.row + (to.row - from.row) * f),
      col: Math.round(from.col + (to.col - from.col) * f),
    });
  }
  return line;
}

/** The gallery: newest painted first. */
export const byNewest = (drawings: readonly Drawing[]): Drawing[] =>
  [...drawings].sort((a, b) => b.updated - a.updated);

// --- Saving ---

export interface Saved {
  /** The drawing open in Paint, shown again next time. */
  current: string | null;
  drawings: Drawing[];
}

const VERSION = 1;
const COLOR_DIGITS = /^[0-8]+$/;

/** A compact text: one digit per cell. */
export function serialize(saved: Saved): string {
  return JSON.stringify({
    v: VERSION,
    data: {
      current: saved.current,
      drawings: saved.drawings.map((d) => ({ id: d.id, cells: d.cells.join(''), updated: d.updated })),
    },
  });
}

/** Reads what `serialize` wrote; anything unknown or damaged is left out. */
export function deserialize(raw: string | null): Saved {
  const none: Saved = { current: null, drawings: [] };
  if (!raw) return none;
  try {
    const parsed = JSON.parse(raw) as { v?: unknown; data?: { current?: unknown; drawings?: unknown } };
    if (parsed.v !== VERSION || !parsed.data || !Array.isArray(parsed.data.drawings)) return none;
    const drawings: Drawing[] = [];
    for (const item of parsed.data.drawings as { id?: unknown; cells?: unknown; updated?: unknown }[]) {
      if (typeof item?.id !== 'string' || typeof item.updated !== 'number') continue;
      if (typeof item.cells !== 'string' || item.cells.length !== CELL_COUNT || !COLOR_DIGITS.test(item.cells)) continue;
      const cells = [...item.cells].map(Number);
      if (isBlank(cells)) continue;
      drawings.push({ id: item.id, cells, updated: item.updated });
    }
    const current = typeof parsed.data.current === 'string' ? parsed.data.current : null;
    return { current, drawings };
  } catch {
    return none;
  }
}

// --- The workshop: drawings, the open one, the tool and undo ---

export interface Storage {
  load(): string | null;
  save(text: string): void;
}

export interface WorkshopView {
  /** The drawing open in Paint (maybe blank and not in the gallery yet). */
  current: Drawing;
  /** Saved drawings, newest first. A blank drawing is never among them. */
  gallery: Drawing[];
  tool: Tool;
  /** Mirror mode: what is painted is reflected across the middle. Not saved. */
  mirror: boolean;
  canUndo: boolean;
}

export interface Workshop {
  view(): WorkshopView;
  subscribe(listener: () => void): void;
  setTool(tool: Tool): void;
  setMirror(on: boolean): void;
  /** One complete action at once: a tap, a header or the corner. */
  paint(targets: readonly number[]): void;
  /** A drag paints as it goes and is undone as a whole. */
  beginStroke(): void;
  strokeTo(targets: readonly number[]): void;
  endStroke(): void;
  undo(): void;
  /** Starts from the plain table. */
  create(): void;
  open(id: string): void;
  /** A copy, newest of all, opened at once. */
  duplicate(id: string): void;
  remove(id: string): void;
}

/** The bottom undo step after "New": the drawing left behind and its own undo steps. */
interface Return {
  id: string;
  history: (Cells | Return)[];
}

/** Undo steps kept in memory for the open drawing. */
const UNDO_LIMIT = 100;

let lastId = 0;
/** Unique enough on one device; no crypto needed (it is missing on http). */
function newId(now: number): string {
  lastId = Math.max(lastId + 1, now);
  return lastId.toString(36);
}

export function createWorkshop(storage: Storage, now: () => number = Date.now): Workshop {
  const saved = deserialize(storage.load());
  let drawings = saved.drawings;
  let current: Drawing =
    drawings.find((d) => d.id === saved.current) ??
    byNewest(drawings)[0] ??
    { id: newId(now()), cells: emptyCells(), updated: now() };
  let tool: Tool = 1;
  let mirror = false;
  /** Undo steps: earlier cells, or (at the bottom, after "New") the drawing left behind. */
  let history: (Cells | Return)[] = [];
  /** Cells before the drag in progress, or null when no drag is going on. */
  let strokeBase: Cells | null = null;
  const listeners = new Set<() => void>();

  const notify = () => listeners.forEach((listener) => listener());
  const reach = (targets: readonly number[]) => (mirror ? mirrorTargets(targets) : targets);

  function persist(): void {
    storage.save(serialize({ current: current.id, drawings }));
  }

  /** The open drawing changed: keep it in the gallery only if something is painted. */
  function store(cells: Cells): void {
    current = { ...current, cells, updated: now() };
    drawings = drawings.filter((d) => d.id !== current.id);
    if (!isBlank(cells)) drawings.push(current);
    persist();
  }

  function remember(before: Cells): void {
    history = [...history, before].slice(-UNDO_LIMIT);
  }

  function switchTo(drawing: Drawing, undo: (Cells | Return)[] = []): void {
    current = drawing;
    history = undo;
    strokeBase = null;
    persist();
    notify();
  }

  return {
    view: () => ({ current, gallery: byNewest(drawings), tool, mirror, canUndo: history.length > 0 }),
    subscribe: (listener) => void listeners.add(listener),
    setTool(next) {
      if (next === tool || next < 0 || next > PAINT_COLORS.length) return;
      tool = next;
      notify();
    },
    setMirror(on) {
      if (on === mirror) return;
      mirror = on;
      notify();
    },
    paint(targets) {
      const cells = paintCells(current.cells, reach(targets), tool);
      if (sameCells(cells, current.cells)) return;
      remember(current.cells);
      store(cells);
      notify();
    },
    beginStroke() {
      strokeBase = current.cells;
    },
    strokeTo(targets) {
      if (!strokeBase) return;
      const cells = paintCells(current.cells, reach(targets), tool);
      if (sameCells(cells, current.cells)) return;
      // Shown at once; saved and remembered for undo when the finger lifts.
      current = { ...current, cells };
      notify();
    },
    endStroke() {
      if (!strokeBase) return;
      const before = strokeBase;
      strokeBase = null;
      if (sameCells(before, current.cells)) return;
      remember(before);
      store(current.cells);
      notify();
    },
    undo() {
      const before = history.at(-1);
      if (!before || strokeBase) return;
      history = history.slice(0, -1);
      if (!('id' in before)) {
        store(before);
        notify();
        return;
      }
      // Back to the drawing "New" left, as it is now (unless it was deleted).
      const left = drawings.find((d) => d.id === before.id);
      if (left) switchTo(left, before.history);
      else notify();
    },
    create() {
      if (isBlank(current.cells)) return;
      // A tap on "New" by mistake is undone like any other step.
      switchTo({ id: newId(now()), cells: emptyCells(), updated: now() }, [{ id: current.id, history }]);
    },
    open(id) {
      const drawing = drawings.find((d) => d.id === id);
      if (drawing && drawing.id !== current.id) switchTo(drawing);
    },
    duplicate(id) {
      const original = drawings.find((d) => d.id === id);
      if (!original) return;
      const copy: Drawing = { id: newId(now()), cells: original.cells, updated: now() };
      drawings = [...drawings, copy];
      switchTo(copy);
    },
    remove(id) {
      if (!drawings.some((d) => d.id === id)) return;
      drawings = drawings.filter((d) => d.id !== id);
      if (id === current.id) {
        switchTo(byNewest(drawings)[0] ?? { id: newId(now()), cells: emptyCells(), updated: now() });
      } else {
        persist();
        notify();
      }
    },
  };
}
