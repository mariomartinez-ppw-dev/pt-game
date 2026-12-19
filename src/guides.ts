import type { Board } from './board';
import { TABLE_SIZE } from './math';
import { TAP_MODES, tapBuild, tapDiagonal, tapTwins, type Mode, type State, type Store } from './state';

/** Modes where a tap on a cell does something of its own, and the guides are put away. */
const taps = (mode: Mode): boolean => TAP_MODES.includes(mode) || mode === 'build';

/**
 * A tap on a cell: in the tap curiosities, look for the twin or pick the
 * question; in 'build', place the picked tile or take one back.
 */
function tapCell(state: State, row: number, col: number): Partial<State> {
  if (state.mode === 'build') return tapBuild(state, row, col);
  return state.mode === 'twins' ? tapTwins(state, row, col) : tapDiagonal(row, col);
}

/** Movement (px) that turns a press on a cell into a drag instead of a tap. */
const DRAG_THRESHOLD = 8;

type Axis = 'row' | 'col';
export type Zone = { kind: 'margin' } | { kind: 'header' } | { kind: 'data'; index: number };

interface Drag {
  pointerId: number;
  startX: number;
  startY: number;
  /** Cell where the press started, if it started on a data cell. */
  startCell: { row: number; col: number } | null;
  /** Locked axis; null while a press on a cell is still a potential tap. */
  axis: Axis | null;
}

/** Classifies a coordinate along one axis: margin, header or a data index. */
export function zoneAt(position: number, start: number, size: number): Zone {
  const index = Math.floor((position - start) / size) + 1;
  if (index >= 1) return { kind: 'data', index: Math.min(TABLE_SIZE, index) };
  if (index === 0) return { kind: 'header' };
  return { kind: 'margin' };
}

function indexAt(position: number, start: number, size: number): number {
  const index = Math.floor((position - start) / size) + 1;
  return Math.min(TABLE_SIZE, Math.max(1, index));
}

/**
 * Ruler (row) and guide (col) instrument.
 *
 * - Tap a cell: both guides move to it.
 * - Tap or drag a row header / left margin: moves the ruler vertically.
 * - Tap or drag a column header / top margin: moves the guide horizontally.
 * - Drag starting on any cell: horizontal movement slides the column guide
 *   (the child's "slide along the row" gesture), vertical movement moves
 *   the ruler. A parked orthogonal guide is placed on the starting cell.
 * - Keyboard: arrows move the crossing, Home/End jump within the row,
 *   Enter/Space select the focused cell.
 *
 * In 'paint' mode the guides are put away and the brush (src/brush.ts) takes
 * the board instead. In the tap curiosities ('twins', 'diagonal') they are put
 * away too: a tap (or Enter on the focused cell) answers the curiosity, and
 * the arrows only move the focus. 'build' works the same way: a tap (or
 * Enter) places the picked tile or takes one back, and Escape puts the
 * picked tile down.
 */
export function attachGuides(board: Board, store: Store): void {
  const el = board.element;
  let drag: Drag | null = null;

  function moveAlong(axis: Axis, x: number, y: number): void {
    const area = board.dataArea();
    if (axis === 'row') store.set({ row: indexAt(y, area.top, area.cellHeight) });
    else store.set({ col: indexAt(x, area.left, area.cellWidth) });
  }

  el.addEventListener('pointerdown', (event) => {
    if (drag || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const { mode } = store.get();
    if (mode === 'paint') return;
    const area = board.dataArea();
    const zx = zoneAt(event.clientX, area.left, area.cellWidth);
    const zy = zoneAt(event.clientY, area.top, area.cellHeight);
    if (taps(mode) && (zx.kind !== 'data' || zy.kind !== 'data')) return;

    let axis: Axis | null;
    let startCell: Drag['startCell'] = null;
    if (zx.kind === 'data' && zy.kind === 'data') {
      axis = null;
      startCell = { row: zy.index, col: zx.index };
    } else if (zx.kind === 'margin' || (zx.kind === 'header' && zy.kind === 'data')) {
      axis = 'row';
    } else if (zy.kind === 'margin' || (zy.kind === 'header' && zx.kind === 'data')) {
      axis = 'col';
    } else {
      return; // The corner: nothing to move.
    }

    event.preventDefault();
    el.setPointerCapture(event.pointerId);
    drag = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, startCell, axis };
    if (axis) moveAlong(axis, event.clientX, event.clientY);
  });

  el.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (taps(store.get().mode)) return; // Only taps: nothing to drag.
    if (!drag.axis) {
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < DRAG_THRESHOLD) return;
      drag.axis = Math.abs(dx) > Math.abs(dy) ? 'col' : 'row';
      // Lay the missing guide on the starting cell, like resting a finger on it.
      const state = store.get();
      if (drag.startCell && drag.axis === 'col' && state.row === 0) store.set({ row: drag.startCell.row });
      if (drag.startCell && drag.axis === 'row' && state.col === 0) store.set({ col: drag.startCell.col });
    }
    moveAlong(drag.axis, event.clientX, event.clientY);
  });

  function endDrag(event: PointerEvent, cancelled: boolean): void {
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (!cancelled && !drag.axis && drag.startCell) {
      const state = store.get();
      const { row, col } = drag.startCell;
      store.set(taps(state.mode) ? tapCell(state, row, col) : drag.startCell);
    }
    drag = null;
  }
  el.addEventListener('pointerup', (event) => endDrag(event, false));
  el.addEventListener('pointercancel', (event) => endDrag(event, true));
  el.addEventListener('contextmenu', (event) => event.preventDefault());

  el.addEventListener('keydown', (event) => {
    const state = store.get();
    const { row, col, mode } = state;
    if (mode === 'paint') return;
    const focused = (event.target as HTMLElement).dataset;
    if (taps(mode)) {
      if (event.key === 'Escape' && state.picked !== null) {
        event.preventDefault();
        store.set({ picked: null });
        return;
      }
      const at = { row: Number(focused.row), col: Number(focused.col) };
      if (!at.row || !at.col) return;
      const step: Record<string, [number, number]> = {
        ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
      };
      if (event.key === 'Enter' || event.key === ' ') store.set(tapCell(state, at.row, at.col));
      else if (step[event.key]) {
        const clamp = (n: number) => Math.min(TABLE_SIZE, Math.max(1, n));
        board.focusCell(clamp(at.row + step[event.key][0]), clamp(at.col + step[event.key][1]));
      } else return;
      event.preventDefault();
      return;
    }
    let next: { row: number; col: number } | null = null;

    if (!row || !col) {
      // First key press places both guides where focus already is.
      if (event.key.startsWith('Arrow') || event.key === 'Enter' || event.key === ' ') {
        next = { row: Number(focused.row) || row || 1, col: Number(focused.col) || col || 1 };
      }
    } else {
      switch (event.key) {
        case 'ArrowUp': next = { row: row - 1, col }; break;
        case 'ArrowDown': next = { row: row + 1, col }; break;
        case 'ArrowLeft': next = { row, col: col - 1 }; break;
        case 'ArrowRight': next = { row, col: col + 1 }; break;
        case 'Home': next = { row, col: 1 }; break;
        case 'End': next = { row, col: TABLE_SIZE }; break;
        case 'Enter':
        case ' ':
          if (focused.row && focused.col) next = { row: Number(focused.row), col: Number(focused.col) };
          break;
      }
    }
    if (!next) return;
    event.preventDefault();
    next = {
      row: Math.min(TABLE_SIZE, Math.max(1, next.row)),
      col: Math.min(TABLE_SIZE, Math.max(1, next.col)),
    };
    store.set(next);
    board.focusCell(next.row, next.col);
  });
}
