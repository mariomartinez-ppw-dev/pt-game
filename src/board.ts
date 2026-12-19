import type { Strings } from './i18n';
import { TABLE_SIZE, factors } from './math';
import { TAP_MODES, cellView, type State } from './state';
import { fadeIn, glideFrom, ROW_TRACE_MS, TRACE_MS, traceCells } from './motion';
import { icons } from './icons';
import { cellIndex, ERASER, type Cells, type Tool } from './workshop';

/**
 * CSS grid layout of the board (1-based grid lines):
 *   column 1 / row 1 → margins where parked guide handles rest
 *   column 2 / row 2 → row and column headers
 *   from 3 on        → data cells
 * A guide index i (0 = parked) therefore sits on grid line i + 2.
 */
const LINE_OFFSET = 2;

export interface DataArea {
  left: number;
  top: number;
  cellWidth: number;
  cellHeight: number;
}

/** What 'paint' mode shows on the board: the open drawing and the tool. */
export interface Paint {
  cells: Cells;
  tool: Tool;
  /** Mirror mode: the axis between columns 5 and 6 is shown. */
  mirror: boolean;
}

export interface Board {
  element: HTMLElement;
  /**
   * Texts come with every update so the language can change at any time.
   * `paint` is given only in 'paint' mode.
   */
  update(state: State, t: Strings, paint: Paint | null): void;
  /** Screen geometry of the data cells, measured on demand. */
  dataArea(): DataArea;
  /**
   * Moves the focus (and the grid's single tab stop) to a cell. In 'paint'
   * mode headers can be focused too: row or col 0 is a header, both 0 the corner.
   */
  focusCell(row: number, col: number): void;
  /** Where an element of the board sits (row or col 0 for headers), or null. */
  spotOf(el: Element): { row: number; col: number } | null;
  /** Build, "Times table of n": the two strokes round the whole row, checked and complete. */
  traceRow(row: number): void;
}

function place(el: HTMLElement, row: number | string, col: number | string): void {
  el.style.gridRow = String(row);
  el.style.gridColumn = String(col);
}

function make(tag: string, className: string, parent: HTMLElement): HTMLElement {
  const el = document.createElement(tag);
  el.className = className;
  parent.append(el);
  return el;
}

export function createBoard(el: HTMLElement): Board {
  el.setAttribute('role', 'grid');
  el.setAttribute('aria-rowcount', String(TABLE_SIZE + 1));
  el.setAttribute('aria-colcount', String(TABLE_SIZE + 1));

  // Decorative layers: translucent bands under the cells, handles on top.
  const rowBand = make('div', 'band band-row', el);
  const colBand = make('div', 'band band-col', el);
  const rowHandle = make('div', 'handle handle-row', el);
  const colHandle = make('div', 'handle handle-col', el);
  for (const deco of [rowBand, colBand, rowHandle, colHandle]) {
    deco.setAttribute('aria-hidden', 'true');
  }
  place(rowBand, LINE_OFFSET, '1 / -1');
  place(colBand, '1 / -1', LINE_OFFSET);
  // Paint's mirror axis: a dashed line down the middle of the data cells,
  // on the left edge of the column right after the middle.
  const mirrorAxis = make('div', 'mirror-axis', el);
  mirrorAxis.setAttribute('aria-hidden', 'true');
  place(mirrorAxis, `${1 + LINE_OFFSET} / span ${TABLE_SIZE}`, TABLE_SIZE / 2 + 1 + LINE_OFFSET);

  // Rows use display: contents so the cells lay out on the board grid.
  const headerRow = make('div', 'grid-row', el);
  headerRow.setAttribute('role', 'row');
  const corner = make('div', 'corner', headerRow);
  corner.setAttribute('role', 'columnheader');
  corner.textContent = '×';
  corner.tabIndex = -1;
  place(corner, LINE_OFFSET, LINE_OFFSET);

  const colHeaders: HTMLElement[] = [];
  for (const col of factors()) {
    const header = make('div', 'header header-col', headerRow);
    header.setAttribute('role', 'columnheader');
    header.textContent = String(col);
    header.tabIndex = -1;
    place(header, LINE_OFFSET, col + LINE_OFFSET);
    colHeaders[col] = header;
  }

  const rowHeaders: HTMLElement[] = [];
  const cells: HTMLElement[][] = [];
  for (const row of factors()) {
    const rowEl = make('div', 'grid-row', el);
    rowEl.setAttribute('role', 'row');
    const header = make('div', 'header header-row', rowEl);
    header.setAttribute('role', 'rowheader');
    header.textContent = String(row);
    header.tabIndex = -1;
    place(header, row + LINE_OFFSET, LINE_OFFSET);
    rowHeaders[row] = header;

    cells[row] = [];
    for (const col of factors()) {
      const cell = make('div', 'cell', rowEl);
      cell.setAttribute('role', 'gridcell');
      cell.tabIndex = -1;
      cell.dataset.row = String(row);
      cell.dataset.col = String(col);
      // Lets the squares of the Diagonal curiosity appear column by column.
      cell.style.setProperty('--col', String(col));
      place(cell, row + LINE_OFFSET, col + LINE_OFFSET);
      cells[row][col] = cell;
    }
  }

  let focusable = cells[1][1];
  focusable.tabIndex = 0;

  /** A data cell, a header (row or col 0) or the corner (both 0). */
  function target(row: number, col: number): HTMLElement | undefined {
    if (row === 0 && col === 0) return corner;
    if (row === 0) return colHeaders[col];
    if (col === 0) return rowHeaders[row];
    return cells[row]?.[col];
  }

  function setFocusable(next: HTMLElement): void {
    if (next === focusable) return;
    focusable.tabIndex = -1;
    next.tabIndex = 0;
    focusable = next;
  }

  /** Build: an overlay with the four edges the two strokes draw. */
  function makeTrace(): HTMLElement {
    const trace = make('div', 'place-trace', el);
    trace.setAttribute('aria-hidden', 'true');
    // Two strokes of two edges each: top then right, left then bottom.
    for (const side of ['top', 'right', 'left', 'bottom']) make('span', 'trace-edge', trace).dataset.side = side;
    return trace;
  }

  /** Build: two strokes round a cell where a tile has just been placed. */
  function tracePlaced(row: number, col: number): void {
    const trace = makeTrace();
    place(trace, row + LINE_OFFSET, col + LINE_OFFSET);
    traceCells([cells[row][col]], trace, TRACE_MS, () => trace.remove());
  }

  function traceRow(row: number): void {
    const trace = makeTrace();
    place(trace, row + LINE_OFFSET, `${1 + LINE_OFFSET} / span ${TABLE_SIZE}`);
    traceCells(factors().map((col) => cells[row][col]), trace, ROW_TRACE_MS, () => trace.remove());
  }

  /** Which cells were holes at the last update in Build, to see a tile land. */
  let lastHoles: boolean[][] | null = null;
  /** Free or the times table of n: another construction on the board draws no strokes. */
  let lastScope = '';

  let lastStrings: Strings | null = null;
  let last = { row: 0, col: 0, rolling: false };
  let lastPaintKey = '';

  /** Corner and headers: in 'paint' mode they paint (or erase) the whole table, a row, a column. */
  function updateHeaders(t: Strings, paint: Paint | null): void {
    const erasing = paint?.tool === ERASER;
    const key = paint ? `${erasing}` : '';
    if (key === lastPaintKey && t === lastStrings) return;
    lastPaintKey = key;
    if (paint) {
      corner.innerHTML = icons.bucket;
      corner.setAttribute('aria-label', erasing ? t.eraseAll : t.paintAll);
    } else {
      corner.textContent = '×';
      corner.setAttribute('aria-label', t.cornerLabel);
    }
    for (const n of factors()) {
      if (paint) {
        rowHeaders[n].setAttribute('aria-label', erasing ? t.eraseRow(n) : t.paintRow(n));
        colHeaders[n].setAttribute('aria-label', erasing ? t.eraseCol(n) : t.paintCol(n));
      } else {
        rowHeaders[n].removeAttribute('aria-label');
        colHeaders[n].removeAttribute('aria-label');
      }
    }
  }

  function update(state: State, t: Strings, paint: Paint | null): void {
    // During a random roll (and on its last jump) the guides glide instead of
    // jumping, and the crossing's frame and "?" wait until they come to rest.
    const gliding = state.rolling || last.rolling;
    const stopped = last.rolling && !state.rolling;
    const area = gliding ? dataArea() : null;
    updateHeaders(t, paint);
    if (t !== lastStrings) {
      el.setAttribute('aria-label', t.boardLabel);
      lastStrings = t;
    }
    el.dataset.mode = state.mode;
    // Paint, Build and the tap curiosities put the guides away: a touch
    // paints, places a tile, or answers the curiosity.
    const guides = paint === null && state.mode !== 'build' && !TAP_MODES.includes(state.mode);
    const building = state.mode === 'build';
    const scope = `${state.buildKind} ${state.buildRow}`;
    if (scope !== lastScope) lastHoles = null;
    lastScope = scope;
    // "Times table of n": its row header stands out, like a guide's.
    const tableRow = building && state.buildKind === 'row' ? state.buildRow : null;
    const holes: boolean[][] = [];
    for (const row of factors()) {
      holes[row] = [];
      for (const col of factors()) {
        const view = cellView(state, row, col);
        const cell = cells[row][col];
        holes[row][col] = view.hole;
        if (building && lastHoles?.[row][col] && !view.hole) tracePlaced(row, col);
        if (cell.textContent !== view.text) cell.textContent = view.text;
        const color = paint?.cells[cellIndex(row, col)] ?? 0;
        if (color) cell.dataset.paint = String(color);
        else delete cell.dataset.paint;
        let label = view.hole
          ? t.cellHole(row, col)
          : view.blank ? t.cellBlank(row, col)
          : view.hidden ? t.cellHidden(row, col) : t.cellLabel(row, col, view.text);
        if (view.twin) label = t.twinCell(label);
        if (view.tried) label = t.triedCell(label);
        if (color) label = t.paintedCell(label, t.colorName(color));
        if (cell.getAttribute('aria-label') !== label) cell.setAttribute('aria-label', label);
        cell.toggleAttribute('data-selected', view.selected && !state.rolling);
        if (stopped && view.selected) fadeIn(cell);
        cell.toggleAttribute('data-hidden', view.hidden);
        cell.toggleAttribute('data-hole', view.hole);
        cell.toggleAttribute('data-blank', view.blank);
        cell.toggleAttribute('data-visited', view.visited);
        // Back from a square to its number: the number fades in.
        if (cell.hasAttribute('data-square') && !view.square) fadeIn(cell);
        cell.toggleAttribute('data-square', view.square);
        if (view.swapPath) cell.dataset.path = view.swapPath;
        else delete cell.dataset.path;
        cell.toggleAttribute('data-twin', view.twin);
        cell.toggleAttribute('data-tried', view.tried);
        cell.toggleAttribute('data-diagonal', view.diagonal);
        cell.toggleAttribute('data-edge', view.edge);
        cell.setAttribute('aria-selected', String(view.selected));
      }
      rowHeaders[row].toggleAttribute(
        'data-active',
        (guides && state.row === row && !state.rolling) || tableRow === row,
      );
    }
    for (const col of factors()) {
      colHeaders[col].toggleAttribute('data-active', guides && state.col === col && !state.rolling);
    }
    lastHoles = building ? holes : null;
    el.toggleAttribute('data-rolling', state.rolling);

    // No guides in Paint (a touch paints) nor in Twins (a touch looks for a twin).
    // In Build the bands alone mark the hole a dragged tile aims at.
    const aim = state.mode === 'build' ? state.aim : null;
    rowBand.hidden = aim ? false : state.row === 0 || !guides;
    colBand.hidden = aim ? false : state.col === 0 || !guides;
    rowHandle.hidden = !guides;
    colHandle.hidden = !guides;
    mirrorAxis.hidden = !paint?.mirror;
    rowBand.style.gridRow = String((aim ?? state).row + LINE_OFFSET);
    colBand.style.gridColumn = String((aim ?? state).col + LINE_OFFSET);
    place(rowHandle, state.row + LINE_OFFSET, 1);
    place(colHandle, 1, state.col + LINE_OFFSET);
    rowHandle.toggleAttribute('data-parked', state.row === 0);
    colHandle.toggleAttribute('data-parked', state.col === 0);

    if (area && last.row && last.col) {
      const dy = (last.row - state.row) * area.cellHeight;
      const dx = (last.col - state.col) * area.cellWidth;
      glideFrom(rowBand, 0, dy);
      glideFrom(rowHandle, 0, dy);
      glideFrom(colBand, dx, 0);
      glideFrom(colHandle, dx, 0);
    }
    last = { row: state.row, col: state.col, rolling: state.rolling };

    // Roving tabindex: Tab enters the grid at the current crossing. In
    // 'paint' and 'twins' it stays where the keyboard left it.
    if (guides) setFocusable(cells[state.row || 1][state.col || 1]);
  }

  function dataArea(): DataArea {
    const first = cells[1][1].getBoundingClientRect();
    const last = cells[TABLE_SIZE][TABLE_SIZE].getBoundingClientRect();
    return {
      left: first.left,
      top: first.top,
      cellWidth: (last.right - first.left) / TABLE_SIZE,
      cellHeight: (last.bottom - first.top) / TABLE_SIZE,
    };
  }

  function focusCell(row: number, col: number): void {
    const next = target(row, col);
    if (!next) return;
    setFocusable(next);
    next.focus();
  }

  function spotOf(target: Element): { row: number; col: number } | null {
    if (target === corner) return { row: 0, col: 0 };
    const rowHeader = rowHeaders.indexOf(target as HTMLElement);
    if (rowHeader > 0) return { row: rowHeader, col: 0 };
    const colHeader = colHeaders.indexOf(target as HTMLElement);
    if (colHeader > 0) return { row: 0, col: colHeader };
    const { row, col } = (target as HTMLElement).dataset ?? {};
    return row && col ? { row: Number(row), col: Number(col) } : null;
  }

  return { element: el, update, dataArea, focusCell, spotOf, traceRow };
}
