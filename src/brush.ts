import type { Board } from './board';
import { zoneAt } from './guides';
import { TABLE_SIZE } from './math';
import type { Store } from './state';
import {
  allTargets,
  cellIndex,
  cellsBetween,
  colTargets,
  rowTargets,
  type Workshop,
} from './workshop';

type Spot = { row: number; col: number };

/**
 * The brush: in 'paint' mode the board paints instead of moving guides.
 *
 * - Tap a cell: paints it. Drag in any direction: paints every cell the
 *   finger crosses, undone as a whole.
 * - Tap a row or column header: paints the whole row or column.
 * - Tap the corner: paints the whole table (a background).
 * - The eraser tool does the same, clearing instead of painting.
 * - Keyboard: arrows move over cells, headers and corner; Enter or Space
 *   paints there; Ctrl+Z (or ⌘Z) undoes.
 */
export function attachBrush(board: Board, store: Store, workshop: Workshop): void {
  const el = board.element;
  const painting = () => store.get().mode === 'paint';
  let pointerId: number | null = null;
  /** Last cell painted by the drag; null while the finger is off the cells. */
  let lastSpot: Spot | null = null;

  function spotAt(x: number, y: number): Spot {
    const area = board.dataArea();
    const zx = zoneAt(x, area.left, area.cellWidth);
    const zy = zoneAt(y, area.top, area.cellHeight);
    // Row or col 0: a header or its margin. Both 0: the corner.
    const row = zy.kind === 'data' ? zy.index : 0;
    const col = zx.kind === 'data' ? zx.index : 0;
    return { row, col };
  }

  /** What a tap (or Enter) on a spot paints: a cell, a row, a column or everything. */
  function targetsAt({ row, col }: Spot): number[] {
    if (row && col) return [cellIndex(row, col)];
    if (row) return rowTargets(row);
    if (col) return colTargets(col);
    return allTargets();
  }

  el.addEventListener('pointerdown', (event) => {
    if (!painting() || pointerId !== null) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const spot = spotAt(event.clientX, event.clientY);
    event.preventDefault();
    if (spot.row && spot.col) {
      pointerId = event.pointerId;
      el.setPointerCapture(event.pointerId);
      lastSpot = spot;
      workshop.beginStroke();
      workshop.strokeTo(targetsAt(spot));
    } else {
      workshop.paint(targetsAt(spot));
    }
  });

  el.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointerId) return;
    const spot = spotAt(event.clientX, event.clientY);
    if (!spot.row || !spot.col) {
      // Off the cells: nothing is painted, and coming back starts a new line.
      lastSpot = null;
      return;
    }
    const line = lastSpot ? cellsBetween(lastSpot, spot) : [spot];
    lastSpot = spot;
    workshop.strokeTo(line.map((s) => cellIndex(s.row, s.col)));
  });

  function endStroke(event: PointerEvent): void {
    if (event.pointerId !== pointerId) return;
    pointerId = null;
    lastSpot = null;
    workshop.endStroke();
  }
  el.addEventListener('pointerup', endStroke);
  el.addEventListener('pointercancel', endStroke);
  el.addEventListener('lostpointercapture', endStroke);

  el.addEventListener('keydown', (event) => {
    if (!painting()) return;
    const at = board.spotOf(event.target as Element);
    if (!at) return;
    let next: Spot | null = null;
    switch (event.key) {
      case 'ArrowUp': next = { row: at.row - 1, col: at.col }; break;
      case 'ArrowDown': next = { row: at.row + 1, col: at.col }; break;
      case 'ArrowLeft': next = { row: at.row, col: at.col - 1 }; break;
      case 'ArrowRight': next = { row: at.row, col: at.col + 1 }; break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        workshop.paint(targetsAt(at));
        return;
      default:
        return;
    }
    event.preventDefault();
    const clamp = (n: number) => Math.min(TABLE_SIZE, Math.max(0, n));
    board.focusCell(clamp(next.row), clamp(next.col));
  });

  // Undo from the keyboard, unless a dialog is open, the board is hidden (the
  // welcome screen is up) or a text field has the focus.
  document.addEventListener('keydown', (event) => {
    if (!painting() || event.key.toLowerCase() !== 'z' || !(event.ctrlKey || event.metaKey) || event.shiftKey) return;
    if (document.querySelector('dialog[open]') || el.closest('[hidden]')) return;
    if ((event.target as Element).closest('input, textarea')) return;
    event.preventDefault();
    workshop.undo();
  });
}
