import { describe, expect, it } from 'vitest';
import {
  check,
  deserializeBuild,
  isHole,
  emptyPlaced,
  nearestHole,
  place,
  serializeBuild,
  stacks,
  takeBack,
  tileCounts,
  tilesLeft,
  wrongTiles,
  type Placed,
} from './build';
import { strings } from './i18n';
import { factors, product } from './math';
import { resultText } from './result';
import {
  boardTiles,
  cellView,
  checkTiles,
  chooseRow,
  holeRows,
  setBuildKind,
  createStore,
  initialState,
  pickStack,
  placeTile,
  setMode,
  summarize,
  takeApart,
  takeTile,
  tapBuild,
} from './state';
import { cellIndex } from './workshop';

/** Every cell with its right tile. */
const full = (): Placed => {
  let placed = emptyPlaced();
  for (const row of factors()) for (const col of factors()) placed = place(placed, row, col, product(row, col));
  return placed;
};

describe('tray', () => {
  it('has one stack per distinct product, 42 in all, smallest first', () => {
    const tray = stacks(emptyPlaced());
    expect(tray).toHaveLength(42);
    expect(tray.map((s) => s.value)).toEqual([...tray.map((s) => s.value)].sort((a, b) => a - b));
    expect(tray[0]).toEqual({ value: 1, total: 1, left: 1 });
    expect(tray.at(-1)).toEqual({ value: 100, total: 1, left: 1 });
  });

  it('holds 100 tiles, one per cell, never more than 4 of a value', () => {
    const counts = [...tileCounts().values()];
    expect(counts.reduce((a, b) => a + b, 0)).toBe(100);
    expect(Math.max(...counts)).toBe(4);
    expect(tileCounts().get(24)).toBe(4);
    expect(tileCounts().get(49)).toBe(1);
    expect(tileCounts().get(11)).toBeUndefined();
  });

  it('keeps every stack in place when it runs out', () => {
    const tray = stacks(full());
    expect(tray).toHaveLength(42);
    expect(tray.every((s) => s.left === 0)).toBe(true);
  });
});

describe('placing', () => {
  it('fits a tile by value: a 24 goes in any hole whose product is 24', () => {
    let placed = emptyPlaced();
    for (const [row, col] of [[3, 8], [4, 6], [6, 4], [8, 3]]) placed = place(placed, row, col, 24);
    expect(tilesLeft(placed, 24)).toBe(0);
    expect(wrongTiles(placed)).toEqual([]);
  });

  it('accepts a wrong value too: nothing says so until Check', () => {
    const placed = place(emptyPlaced(), 4, 6, 25);
    expect(placed[cellIndex(4, 6)]).toBe(25);
    expect(wrongTiles(placed)).toEqual([{ row: 4, col: 6 }]);
  });

  it('never places on a taken hole, from an empty stack, a value without tiles or outside the table', () => {
    const one = place(emptyPlaced(), 7, 7, 49);
    expect(place(one, 7, 7, 1)).toBe(one);
    expect(place(one, 1, 1, 49)).toBe(one);
    expect(place(one, 1, 1, 11)).toBe(one);
    expect(place(one, 0, 1, 1)).toBe(one);
    expect(place(one, 11, 1, 1)).toBe(one);
  });

  it('takes a tile back to its stack', () => {
    const placed = place(emptyPlaced(), 2, 3, 6);
    expect(tilesLeft(placed, 6)).toBe(3);
    const back = takeBack(placed, 2, 3);
    expect(back[cellIndex(2, 3)]).toBe(0);
    expect(tilesLeft(back, 6)).toBe(4);
    expect(takeBack(back, 2, 3)).toBe(back);
  });
});

describe('check', () => {
  it('sends only the wrong tiles back; the empty holes mark them', () => {
    let placed = place(emptyPlaced(), 4, 6, 24);
    placed = place(placed, 6, 4, 25);
    placed = place(placed, 3, 3, 8);
    const checked = check(placed);
    expect(checked[cellIndex(4, 6)]).toBe(24);
    expect(checked[cellIndex(6, 4)]).toBe(0);
    expect(checked[cellIndex(3, 3)]).toBe(0);
    expect(tilesLeft(checked, 25)).toBe(1);
  });

  it('leaves a right construction as it is', () => {
    const placed = full();
    expect(check(placed)).toBe(placed);
  });
});

describe('saving', () => {
  it('round-trips a construction', () => {
    const placed = place(place(emptyPlaced(), 4, 6, 25), 1, 1, 1);
    expect(deserializeBuild(serializeBuild(placed))).toEqual(placed);
    expect(deserializeBuild(serializeBuild(full()))).toEqual(full());
  });

  it('starts empty from nothing, a damaged save or another version', () => {
    expect(deserializeBuild(null)).toEqual(emptyPlaced());
    expect(deserializeBuild('{oops')).toEqual(emptyPlaced());
    expect(deserializeBuild(JSON.stringify({ v: 2, placed: emptyPlaced() }))).toEqual(emptyPlaced());
    expect(deserializeBuild(JSON.stringify({ v: 1, placed: [1, 2] }))).toEqual(emptyPlaced());
  });

  it('drops values without tiles and more tiles of a value than exist', () => {
    const raw = [...emptyPlaced()];
    raw[0] = 11;
    raw[1] = 49;
    raw[2] = 49;
    raw[3] = 'x' as unknown as number;
    const placed = deserializeBuild(JSON.stringify({ v: 1, placed: raw }));
    expect(placed.slice(0, 4)).toEqual([0, 49, 0, 0]);
  });
});

describe("cellView in 'build'", () => {
  const building = { ...initialState, mode: 'build' as const, row: 4, col: 6 };

  it('never shows a product: holes are empty', () => {
    for (const row of factors()) {
      for (const col of factors()) {
        const view = cellView(building, row, col);
        expect(view).toMatchObject({ text: '', hole: true, inRow: false, inCol: false, selected: false });
      }
    }
  });

  it('shows the placed tile, right or wrong', () => {
    const state = { ...building, placed: place(place(emptyPlaced(), 4, 6, 25), 3, 8, 24) };
    expect(cellView(state, 4, 6)).toMatchObject({ text: '25', hole: false });
    expect(cellView(state, 3, 8)).toMatchObject({ text: '24', hole: false });
    expect(cellView(state, 6, 4)).toMatchObject({ text: '', hole: true });
  });

  it('keeps the operation for other modes but the strip shows none of it', () => {
    expect(summarize(building)).toEqual({ kind: 'none' });
    for (const t of [strings.es, strings.en]) expect(resultText(building, t)).not.toContain('24');
  });

  it('does not touch the other modes: the 100 products are still there', () => {
    const state = { ...initialState, placed: place(emptyPlaced(), 4, 6, 25) };
    for (const row of factors()) {
      for (const col of factors()) {
        expect(cellView(state, row, col)).toMatchObject({ text: String(row * col), hole: false });
      }
    }
  });
});

describe('build actions', () => {
  it('place, take back, check and take apart through the store', () => {
    const store = createStore();
    store.set(setMode('build'));
    store.set(placeTile(store.get(), 4, 6, 24));
    store.set(placeTile(store.get(), 2, 2, 5));
    expect(cellView(store.get(), 4, 6).text).toBe('24');
    store.set(takeTile(store.get(), 4, 6));
    expect(cellView(store.get(), 4, 6).hole).toBe(true);
    store.set(placeTile(store.get(), 4, 6, 24));
    store.set(checkTiles(store.get()));
    expect(cellView(store.get(), 2, 2).hole).toBe(true);
    expect(cellView(store.get(), 4, 6).text).toBe('24');
    store.set(takeApart(store.get()));
    expect(store.get().placed).toEqual(emptyPlaced());
  });

  it('keeps the construction across modes', () => {
    const store = createStore();
    store.set(setMode('build'));
    store.set(placeTile(store.get(), 4, 6, 24));
    store.set(setMode('cover'));
    store.set(setMode('build'));
    expect(cellView(store.get(), 4, 6).text).toBe('24');
  });

  it('notifies only on a real change', () => {
    const store = createStore();
    let calls = 0;
    store.subscribe(() => calls++);
    store.set(setMode('build'));
    store.set(takeTile(store.get(), 1, 1));
    store.set(checkTiles(store.get()));
    store.set(takeApart(store.get()));
    expect(calls).toBe(1);
  });
});

describe('picking a stack and tapping a cell', () => {
  const building = () => {
    const store = createStore();
    store.set(setMode('build'));
    return store;
  };

  it('puts the picked tile in a hole, then the hand is empty', () => {
    const store = building();
    store.set(pickStack(store.get(), 24));
    expect(store.get().picked).toBe(24);
    store.set(tapBuild(store.get(), 6, 4));
    expect(cellView(store.get(), 6, 4).text).toBe('24');
    expect(store.get().picked).toBeNull();
  });

  it('a hole with nothing picked does nothing', () => {
    const store = building();
    const before = store.get();
    store.set(tapBuild(store.get(), 6, 4));
    expect(store.get()).toBe(before);
  });

  it('a placed tile goes back, even with another one picked', () => {
    const store = building();
    store.set(pickStack(store.get(), 24));
    store.set(tapBuild(store.get(), 6, 4));
    store.set(pickStack(store.get(), 7));
    store.set(tapBuild(store.get(), 6, 4));
    expect(cellView(store.get(), 6, 4).hole).toBe(true);
    expect(store.get().picked).toBe(7);
  });

  it('tapping the picked stack again puts it down', () => {
    const store = building();
    store.set(pickStack(store.get(), 24));
    store.set(pickStack(store.get(), 24));
    expect(store.get().picked).toBeNull();
  });

  it('never picks from an empty stack, and forgets the pick outside build', () => {
    const store = building();
    store.set(pickStack(store.get(), 49));
    store.set(tapBuild(store.get(), 7, 7));
    store.set(pickStack(store.get(), 49));
    expect(store.get().picked).toBeNull();
    store.set(pickStack(store.get(), 24));
    store.set(setMode('cover'));
    expect(store.get().picked).toBeNull();
    store.set({ mode: 'build' });
    expect(store.get().picked).toBeNull();
  });
});

describe('magnet', () => {
  it('points at the hole under the tile', () => {
    expect(nearestHole(emptyPlaced(), 4.2, 5.9)).toEqual({ row: 4, col: 6 });
  });

  it('skips taken holes: the nearest free one, right or not', () => {
    const placed = place(emptyPlaced(), 4, 6, 25);
    const aim = nearestHole(placed, 4, 6);
    expect(aim).not.toBeNull();
    expect(Math.abs(aim!.row - 4) + Math.abs(aim!.col - 6)).toBe(1);
  });

  it('reaches a little past the edge, not further', () => {
    expect(nearestHole(emptyPlaced(), 0.1, 1)).toEqual({ row: 1, col: 1 });
    expect(nearestHole(emptyPlaced(), 10.9, 10)).toEqual({ row: 10, col: 10 });
    expect(nearestHole(emptyPlaced(), -0.1, 5)).toBeNull();
    expect(nearestHole(emptyPlaced(), 11.1, 5)).toBeNull();
    expect(nearestHole(emptyPlaced(), 5, 12)).toBeNull();
    expect(nearestHole(emptyPlaced(), NaN, 5)).toBeNull();
  });

  it('finds nothing in a full table', () => {
    expect(nearestHole(full(), 5, 5)).toBeNull();
  });

  it('the aim marks the guides only in build, and clears on a taken hole', () => {
    const store = createStore();
    store.set(setMode('build'));
    store.set({ aim: { row: 4, col: 6 } });
    expect(cellView(store.get(), 4, 6)).toMatchObject({ inRow: true, inCol: true, selected: true, text: '', hole: true });
    expect(cellView(store.get(), 4, 1)).toMatchObject({ inRow: true, inCol: false });
    store.set(placeTile(store.get(), 4, 6, 24));
    expect(store.get().aim).toBeNull();
    store.set({ aim: { row: 1, col: 1 } });
    store.set(setMode('table'));
    expect(store.get().aim).toBeNull();
  });
});

describe('times table of n', () => {
  const inBuild = () => {
    const store = createStore();
    store.set(setMode('build'));
    return store;
  };

  it('has one tile for each value of row n, smallest first', () => {
    expect(stacks(emptyPlaced(), [7]).map(({ value, total }) => [value, total])).toEqual(
      factors().map((col) => [7 * col, 1]),
    );
    expect(stacks(emptyPlaced(), [])).toEqual([]);
  });

  it('only row n has holes; a tile elsewhere, or a value off the row, does not go in', () => {
    const placed = emptyPlaced();
    expect(isHole(placed, 7, 3, [7])).toBe(true);
    expect(isHole(placed, 3, 7, [7])).toBe(false);
    expect(place(placed, 3, 7, 21, [7])).toBe(placed);
    expect(place(placed, 7, 3, 24, [7])).toBe(placed);
    // Any value of the row fits any of its holes, as in Free.
    expect(place(placed, 7, 3, 28, [7])[cellIndex(7, 3)]).toBe(28);
  });

  it('the magnet only aims at row n', () => {
    expect(nearestHole(emptyPlaced(), 2, 4, [7])).toEqual({ row: 7, col: 4 });
    expect(nearestHole(emptyPlaced(), 2, 4, [])).toBeNull();
  });

  it('starts with no row: no holes and no tiles until n is chosen', () => {
    const store = inBuild();
    store.set(setBuildKind('row'));
    const state = store.get();
    expect(state.buildRow).toBeNull();
    expect(holeRows(state)).toEqual([]);
    expect(cellView(state, 1, 1)).toMatchObject({ hole: false, blank: true, text: '' });
    store.set(pickStack(store.get(), 7));
    expect(store.get().picked).toBeNull();
  });

  it('shows only row n as holes, the rest blank, never a product', () => {
    const store = inBuild();
    store.set(setBuildKind('row'));
    store.set(chooseRow(7));
    const state = store.get();
    for (const row of factors()) {
      for (const col of factors()) {
        const view = cellView(state, row, col);
        expect(view.hole).toBe(row === 7);
        expect(view.blank).toBe(row !== 7);
        expect(view.text).toBe('');
      }
    }
    expect(summarize(state)).toEqual({ kind: 'none' });
  });

  it('places, checks and takes apart on its own row, leaving Free as it was', () => {
    const store = inBuild();
    store.set(placeTile(store.get(), 4, 6, 24));
    const free = store.get().placed;
    store.set(setBuildKind('row'));
    store.set(chooseRow(4));
    // Free's 24 is not on the board: row 4 starts empty.
    expect(cellView(store.get(), 4, 6)).toMatchObject({ hole: true, text: '' });
    store.set(tapBuild({ ...store.get(), picked: 24 }, 4, 6));
    store.set(placeTile(store.get(), 4, 7, 32));
    expect(boardTiles(store.get())[cellIndex(4, 6)]).toBe(24);
    expect(cellView(store.get(), 4, 7).text).toBe('32');
    store.set(checkTiles(store.get()));
    expect(cellView(store.get(), 4, 7).hole).toBe(true);
    expect(cellView(store.get(), 4, 6).text).toBe('24');
    store.set(takeTile(store.get(), 4, 6));
    expect(boardTiles(store.get()).some(Boolean)).toBe(false);
    store.set(placeTile(store.get(), 4, 1, 4));
    store.set(takeApart(store.get()));
    expect(boardTiles(store.get()).some(Boolean)).toBe(false);
    expect(store.get().placed).toBe(free);
    store.set(setBuildKind('free'));
    expect(cellView(store.get(), 4, 6)).toMatchObject({ text: '24', blank: false });
  });

  it('another table, or choosing the times table again, starts from zero', () => {
    const store = inBuild();
    store.set(setBuildKind('row'));
    store.set(chooseRow(3));
    store.set(placeTile(store.get(), 3, 3, 9));
    store.set(chooseRow(5));
    expect(boardTiles(store.get()).some(Boolean)).toBe(false);
    store.set(placeTile(store.get(), 5, 1, 5));
    store.set(setBuildKind('row'));
    expect(store.get().buildRow).toBeNull();
    expect(boardTiles(store.get()).some(Boolean)).toBe(false);
  });

  it('is never kept: leaving the mode, or choosing it again, starts on Free', () => {
    const store = inBuild();
    store.set(setBuildKind('row'));
    store.set(chooseRow(6));
    store.set(placeTile(store.get(), 6, 2, 12));
    store.set(setMode('table'));
    expect(store.get()).toMatchObject({ buildKind: 'free', buildRow: null });
    expect(store.get().rowPlaced.some(Boolean)).toBe(false);
    store.set(setMode('build'));
    store.set(setBuildKind('row'));
    store.set(chooseRow(6));
    expect(boardTiles(store.get()).some(Boolean)).toBe(false);
  });

  it('rejects a row outside 1..10', () => {
    const store = inBuild();
    store.set(setBuildKind('row'));
    for (const n of [0, 11, 2.5, NaN]) {
      store.set(chooseRow(n));
      expect(store.get().buildRow).toBeNull();
    }
  });
});
