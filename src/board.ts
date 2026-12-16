import type { Strings } from './i18n';
import { TABLE_SIZE, factors } from './math';
import { cellView, type State } from './state';
import { fadeIn, glideFrom } from './motion';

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

export interface Board {
  element: HTMLElement;
  /** Texts come with every update so the language can change at any time. */
  update(state: State, t: Strings): void;
  /** Screen geometry of the data cells, measured on demand. */
  dataArea(): DataArea;
  focusCell(row: number, col: number): void;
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

  // Rows use display: contents so the cells lay out on the board grid.
  const headerRow = make('div', 'grid-row', el);
  headerRow.setAttribute('role', 'row');
  const corner = make('div', 'corner', headerRow);
  corner.setAttribute('role', 'columnheader');
  corner.textContent = '×';
  place(corner, LINE_OFFSET, LINE_OFFSET);

  const colHeaders: HTMLElement[] = [];
  for (const col of factors()) {
    const header = make('div', 'header header-col', headerRow);
    header.setAttribute('role', 'columnheader');
    header.textContent = String(col);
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
    place(header, row + LINE_OFFSET, LINE_OFFSET);
    rowHeaders[row] = header;

    cells[row] = [];
    for (const col of factors()) {
      const cell = make('div', 'cell', rowEl);
      cell.setAttribute('role', 'gridcell');
      cell.tabIndex = -1;
      cell.dataset.row = String(row);
      cell.dataset.col = String(col);
      place(cell, row + LINE_OFFSET, col + LINE_OFFSET);
      cells[row][col] = cell;
    }
  }

  let focusable = cells[1][1];
  focusable.tabIndex = 0;

  let lastStrings: Strings | null = null;
  let last = { row: 0, col: 0, rolling: false };

  function update(state: State, t: Strings): void {
    // During a random roll (and on its last jump) the guides glide instead of
    // jumping, and the crossing's frame and "?" wait until they come to rest.
    const gliding = state.rolling || last.rolling;
    const stopped = last.rolling && !state.rolling;
    const area = gliding ? dataArea() : null;
    if (t !== lastStrings) {
      el.setAttribute('aria-label', t.boardLabel);
      corner.setAttribute('aria-label', t.cornerLabel);
      lastStrings = t;
    }
    for (const row of factors()) {
      for (const col of factors()) {
        const view = cellView(state, row, col);
        const cell = cells[row][col];
        if (cell.textContent !== view.text) cell.textContent = view.text;
        const label = view.hidden ? t.cellHidden(row, col) : t.cellLabel(row, col, view.text);
        if (cell.getAttribute('aria-label') !== label) cell.setAttribute('aria-label', label);
        cell.toggleAttribute('data-selected', view.selected && !state.rolling);
        if (stopped && view.selected) fadeIn(cell);
        cell.toggleAttribute('data-hidden', view.hidden);
        cell.toggleAttribute('data-visited', view.visited);
        // Back from a square to its number: the number fades in.
        if (cell.hasAttribute('data-square') && !view.square) fadeIn(cell);
        cell.toggleAttribute('data-square', view.square);
        if (view.swapPath) cell.dataset.path = view.swapPath;
        else delete cell.dataset.path;
        cell.toggleAttribute('data-reflection', view.reflection);
        cell.setAttribute('aria-selected', String(view.selected));
      }
      rowHeaders[row].toggleAttribute('data-active', state.row === row && !state.rolling);
    }
    for (const col of factors()) {
      colHeaders[col].toggleAttribute('data-active', state.col === col && !state.rolling);
    }
    el.toggleAttribute('data-rolling', state.rolling);

    rowBand.hidden = state.row === 0;
    colBand.hidden = state.col === 0;
    rowBand.style.gridRow = String(state.row + LINE_OFFSET);
    colBand.style.gridColumn = String(state.col + LINE_OFFSET);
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

    // Roving tabindex: Tab enters the grid at the current crossing.
    const next = cells[state.row || 1][state.col || 1];
    if (next !== focusable) {
      focusable.tabIndex = -1;
      next.tabIndex = 0;
      focusable = next;
    }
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
    cells[row]?.[col]?.focus();
  }

  return { element: el, update, dataArea, focusCell };
}
