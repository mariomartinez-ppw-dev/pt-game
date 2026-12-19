import { describe, expect, it } from 'vitest';
import {
  CELL_COUNT,
  ERASER,
  allTargets,
  cellIndex,
  cellsBetween,
  colTargets,
  createWorkshop,
  deserialize,
  emptyCells,
  mirrorTargets,
  paintCells,
  rowTargets,
  serialize,
  type Storage,
} from './workshop';

/** In-memory storage that keeps what was written, like localStorage. */
function memory(initial: string | null = null): Storage & { text: string | null } {
  const box = {
    text: initial,
    load: () => box.text,
    save: (text: string) => void (box.text = text),
  };
  return box;
}

/** A clock that ticks one millisecond per call. */
function clock(start = 1000) {
  let t = start;
  return () => t++;
}

describe('cells', () => {
  it('indexes cells row by row', () => {
    expect(cellIndex(1, 1)).toBe(0);
    expect(cellIndex(1, 10)).toBe(9);
    expect(cellIndex(4, 6)).toBe(35);
    expect(cellIndex(10, 10)).toBe(CELL_COUNT - 1);
  });

  it('targets a whole row, a whole column or the whole table', () => {
    expect(rowTargets(3)).toEqual([20, 21, 22, 23, 24, 25, 26, 27, 28, 29]);
    expect(colTargets(2)).toEqual([1, 11, 21, 31, 41, 51, 61, 71, 81, 91]);
    expect(allTargets()).toHaveLength(CELL_COUNT);
  });

  it('paints and erases without touching the original', () => {
    const blank = emptyCells();
    const painted = paintCells(blank, [0, 5], 4);
    expect(painted[0]).toBe(4);
    expect(painted[5]).toBe(4);
    expect(blank[0]).toBe(0);
    expect(paintCells(painted, [0], ERASER)[0]).toBe(0);
  });

  it('fills the gap a fast finger leaves between two cells', () => {
    expect(cellsBetween({ row: 2, col: 2 }, { row: 2, col: 5 })).toEqual([
      { row: 2, col: 2 },
      { row: 2, col: 3 },
      { row: 2, col: 4 },
      { row: 2, col: 5 },
    ]);
    expect(cellsBetween({ row: 1, col: 1 }, { row: 4, col: 4 })).toHaveLength(4);
    expect(cellsBetween({ row: 7, col: 3 }, { row: 7, col: 3 })).toEqual([{ row: 7, col: 3 }]);
  });
});

describe('mirror', () => {
  it('pairs each column with its reflection across the middle', () => {
    expect(mirrorTargets([cellIndex(3, 2)]).sort((a, b) => a - b)).toEqual([cellIndex(3, 2), cellIndex(3, 9)]);
    expect(mirrorTargets([cellIndex(1, 5)]).sort((a, b) => a - b)).toEqual([cellIndex(1, 5), cellIndex(1, 6)]);
    expect(mirrorTargets([cellIndex(10, 10)]).sort((a, b) => a - b)).toEqual([cellIndex(10, 1), cellIndex(10, 10)]);
  });

  it('reflects both ways, without repeating cells', () => {
    expect(mirrorTargets([cellIndex(4, 8)])).toContain(cellIndex(4, 3));
    expect(mirrorTargets([cellIndex(4, 3), cellIndex(4, 8)])).toHaveLength(2);
    expect(mirrorTargets(rowTargets(6))).toHaveLength(10);
  });
});

describe('saving', () => {
  it('reads back what it writes', () => {
    const cells = paintCells(emptyCells(), [0, 99], 8);
    const saved = { current: 'a', drawings: [{ id: 'a', cells, updated: 5 }] };
    expect(deserialize(serialize(saved))).toEqual(saved);
  });

  it('ignores missing, foreign or damaged data', () => {
    const none = { current: null, drawings: [] };
    expect(deserialize(null)).toEqual(none);
    expect(deserialize('not json')).toEqual(none);
    expect(deserialize(JSON.stringify({ v: 99, data: { drawings: [] } }))).toEqual(none);
    const bad = JSON.stringify({
      v: 1,
      data: {
        current: 'x',
        drawings: [
          { id: 'short', cells: '123', updated: 1 },
          { id: 'color9', cells: '9'.repeat(CELL_COUNT), updated: 1 },
          { id: 'blank', cells: '0'.repeat(CELL_COUNT), updated: 1 },
          { id: 'ok', cells: '1'.repeat(CELL_COUNT), updated: 1 },
        ],
      },
    });
    expect(deserialize(bad).drawings.map((d) => d.id)).toEqual(['ok']);
  });
});

describe('workshop', () => {
  it('starts on a plain table that is not in the gallery yet', () => {
    const workshop = createWorkshop(memory(), clock());
    const view = workshop.view();
    expect(view.current.cells).toEqual(emptyCells());
    expect(view.gallery).toEqual([]);
    expect(view.canUndo).toBe(false);
  });

  it('keeps a table in the gallery once something is painted, and saves it', () => {
    const storage = memory();
    const workshop = createWorkshop(storage, clock());
    workshop.paint([cellIndex(4, 6)]);
    expect(workshop.view().gallery).toHaveLength(1);
    const reopened = createWorkshop(storage, clock(5000));
    expect(reopened.view().current.cells[cellIndex(4, 6)]).toBe(1);
  });

  it('reopens the drawing that was open, not the newest one', () => {
    const storage = memory();
    const workshop = createWorkshop(storage, clock());
    workshop.paint([0]);
    const first = workshop.view().current.id;
    workshop.create();
    workshop.paint([1]);
    workshop.open(first);
    expect(createWorkshop(storage, clock(9000)).view().current.id).toBe(first);
  });

  it('paints with the chosen tool and erases with the eraser', () => {
    const workshop = createWorkshop(memory(), clock());
    workshop.setTool(5);
    workshop.paint(rowTargets(2));
    expect(workshop.view().current.cells[cellIndex(2, 7)]).toBe(5);
    workshop.setTool(ERASER);
    workshop.paint([cellIndex(2, 7)]);
    expect(workshop.view().current.cells[cellIndex(2, 7)]).toBe(0);
  });

  it('undoes whole actions: a tap, a header, a drag', () => {
    const workshop = createWorkshop(memory(), clock());
    workshop.paint([0]);
    workshop.paint(colTargets(3));
    workshop.beginStroke();
    workshop.strokeTo([55]);
    workshop.strokeTo([56]);
    workshop.strokeTo([57]);
    workshop.endStroke();
    const cells = () => workshop.view().current.cells;
    expect([cells()[55], cells()[56], cells()[57]]).toEqual([1, 1, 1]);
    workshop.undo();
    expect([cells()[55], cells()[56], cells()[57]]).toEqual([0, 0, 0]);
    expect(cells()[cellIndex(5, 3)]).toBe(1);
    workshop.undo();
    expect(cells()[cellIndex(5, 3)]).toBe(0);
    expect(cells()[0]).toBe(1);
    workshop.undo();
    expect(cells()).toEqual(emptyCells());
    expect(workshop.view().canUndo).toBe(false);
  });

  it('in mirror mode paints, drags, erases and undoes with the reflection', () => {
    const workshop = createWorkshop(memory(), clock());
    expect(workshop.view().mirror).toBe(false);
    workshop.setMirror(true);
    const cells = () => workshop.view().current.cells;
    workshop.paint([cellIndex(2, 2)]);
    expect(cells()[cellIndex(2, 9)]).toBe(1);
    workshop.paint(colTargets(3));
    expect(cells()[cellIndex(7, 8)]).toBe(1);
    workshop.beginStroke();
    workshop.strokeTo([cellIndex(5, 4)]);
    workshop.strokeTo([cellIndex(6, 4)]);
    workshop.endStroke();
    expect([cells()[cellIndex(5, 7)], cells()[cellIndex(6, 7)]]).toEqual([1, 1]);
    workshop.undo();
    expect([cells()[cellIndex(5, 7)], cells()[cellIndex(6, 7)]]).toEqual([0, 0]);
    workshop.setTool(ERASER);
    workshop.paint([cellIndex(2, 9)]);
    expect([cells()[cellIndex(2, 2)], cells()[cellIndex(2, 9)]]).toEqual([0, 0]);
    workshop.setMirror(false);
    workshop.setTool(1);
    workshop.paint([cellIndex(9, 1)]);
    expect(cells()[cellIndex(9, 10)]).toBe(0);
  });

  it('starts with the mirror off, even after reopening', () => {
    const storage = memory();
    const workshop = createWorkshop(storage, clock());
    workshop.setMirror(true);
    workshop.paint([0]);
    expect(createWorkshop(storage, clock(9000)).view().mirror).toBe(false);
  });

  it('remembers nothing to undo when an action changes nothing', () => {
    const workshop = createWorkshop(memory(), clock());
    workshop.setTool(ERASER);
    workshop.paint(allTargets());
    workshop.beginStroke();
    workshop.endStroke();
    expect(workshop.view().canUndo).toBe(false);
  });

  it('shows a drag as it goes but saves it only when the finger lifts', () => {
    const storage = memory();
    const workshop = createWorkshop(storage, clock());
    workshop.beginStroke();
    workshop.strokeTo([7]);
    expect(workshop.view().current.cells[7]).toBe(1);
    expect(storage.text).toBeNull();
    workshop.endStroke();
    expect(deserialize(storage.text).drawings).toHaveLength(1);
  });

  it('drops a table from the gallery when it is erased back to blank', () => {
    const workshop = createWorkshop(memory(), clock());
    workshop.paint([0]);
    workshop.setTool(ERASER);
    workshop.paint([0]);
    expect(workshop.view().gallery).toEqual([]);
    workshop.undo();
    expect(workshop.view().gallery).toHaveLength(1);
  });

  it('lists the gallery newest first', () => {
    const workshop = createWorkshop(memory(), clock());
    workshop.paint([0]);
    const older = workshop.view().current.id;
    workshop.create();
    workshop.paint([1]);
    const newer = workshop.view().current.id;
    expect(workshop.view().gallery.map((d) => d.id)).toEqual([newer, older]);
    // Opening is not painting: the order stays.
    workshop.open(older);
    expect(workshop.view().gallery.map((d) => d.id)).toEqual([newer, older]);
    workshop.paint([2]);
    expect(workshop.view().gallery.map((d) => d.id)).toEqual([older, newer]);
  });

  it('does not pile up blank tables', () => {
    const workshop = createWorkshop(memory(), clock());
    const blank = workshop.view().current.id;
    workshop.create();
    expect(workshop.view().current.id).toBe(blank);
  });

  it('undoes "New": back to the drawing left, with its own undo', () => {
    const workshop = createWorkshop(memory(), clock());
    workshop.paint([0]);
    workshop.paint([1]);
    const left = workshop.view().current.id;
    workshop.create();
    expect(workshop.view().canUndo).toBe(true);
    workshop.paint([5]);
    workshop.undo();
    expect(workshop.view().current.cells).toEqual(emptyCells());
    workshop.undo();
    expect(workshop.view().current.id).toBe(left);
    expect(workshop.view().gallery.map((d) => d.id)).toEqual([left]);
    workshop.undo();
    expect(workshop.view().current.cells[1]).toBe(0);
    expect(workshop.view().current.cells[0]).toBe(1);
  });

  it('opening a drawing starts its own undo', () => {
    const workshop = createWorkshop(memory(), clock());
    workshop.paint([0]);
    const a = workshop.view().current.id;
    workshop.create();
    workshop.paint([1]);
    workshop.open(a);
    expect(workshop.view().canUndo).toBe(false);
  });

  it('after "New", a drawing deleted meanwhile is not reopened', () => {
    const workshop = createWorkshop(memory(), clock());
    workshop.paint([0]);
    const left = workshop.view().current.id;
    workshop.create();
    const blank = workshop.view().current.id;
    workshop.remove(left);
    workshop.undo();
    expect(workshop.view().current.id).toBe(blank);
    expect(workshop.view().canUndo).toBe(false);
  });

  it('duplicates a table as the newest one and opens the copy', () => {
    const workshop = createWorkshop(memory(), clock());
    workshop.paint([0, 1]);
    const original = workshop.view().current;
    workshop.duplicate(original.id);
    const view = workshop.view();
    expect(view.current.id).not.toBe(original.id);
    expect(view.current.cells).toEqual(original.cells);
    expect(view.gallery.map((d) => d.id)).toEqual([view.current.id, original.id]);
    workshop.paint([2]);
    expect(view.gallery.find((d) => d.id === original.id)?.cells[2]).toBe(0);
  });

  it('removes a table; removing the open one opens the newest left, or a plain one', () => {
    const workshop = createWorkshop(memory(), clock());
    workshop.paint([0]);
    const a = workshop.view().current.id;
    workshop.create();
    workshop.paint([1]);
    const b = workshop.view().current.id;
    workshop.remove(a);
    expect(workshop.view().current.id).toBe(b);
    expect(workshop.view().gallery.map((d) => d.id)).toEqual([b]);
    workshop.remove(b);
    expect(workshop.view().gallery).toEqual([]);
    expect(workshop.view().current.cells).toEqual(emptyCells());
  });
});
