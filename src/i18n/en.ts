import type { Strings } from './es';

const groupsOf = (groups: number, size: number) =>
  `${groups} ${groups === 1 ? 'group' : 'groups'} of ${size}`;

const addedTimes = (term: number, times: number) =>
  `${term} added ${times} ${times === 1 ? 'time' : 'times'}`;

const columnsOf = (columns: number, size: number) =>
  `${columns} ${columns === 1 ? 'column' : 'columns'} of ${size} ${size === 1 ? 'square' : 'squares'}`;

export const en: Strings = {
  appTitle: 'Multiplication table',
  boardLabel: 'Multiplication table from 1 to 10',
  cornerLabel: 'Rows times columns',
  hint: 'Tap a cell or slide a guide',
  offlineReady: 'Available offline',
  rowOnly: (row) => `Row ${row}`,
  colOnly: (col) => `Column ${col}`,
  operation: (row, col, result) => `${row} × ${col} = ${result}`,
  groupsOf,
  cellLabel: (row, col, result) => `${groupsOf(row, col)}: ${result}`,
  cellHidden: (row, col) => `${groupsOf(row, col)}: covered`,
  menu: 'Menu',
  menuLabel: (mode) => `Menu: ${mode}`,
  modeTable: 'Table',
  modeTableHint: 'Find a result with the guides',
  modeSum: 'Sum',
  modeSumHint: 'Reach the result by adding along the row',
  sumEmpty: 'Tap a cell to see it as a sum',
  modeCover: 'Cover',
  modeCoverHint: 'Think of the result before seeing it',
  reveal: 'Reveal',
  randomQuestion: 'Another at random',
  coverEmpty: 'Tap a cell and think of its result',
  coverNext: 'Move a guide for another question',
  modeSwap: 'Swap',
  modeSwapHint: 'What if the order changes?',
  swapEmpty: 'Tap a cell to see it swapped',
  swapSameCell: 'Swapping the order gives the same cell',
  modePaint: 'Paint',
  modePaintHint: 'Decorate the table with colors',
  modePrint: 'Print',
  modePrintHint: 'Take the table home on paper',
  comingSoon: 'Coming soon',
  sectionUnderstand: 'Understand the result',
  sectionCuriosities: 'Curiosities',
  sectionWorkshop: 'Workshop',
  settings: 'Settings',
  language: 'Language',
  languageAuto: 'Device language',
  addedTimes,
  sumLabel: (term, times, total) => `${addedTimes(term, times)}: ${total}`,
  addTerm: (term) => `Add another ${term}`,
  removeTerm: (term) => `Remove a ${term}`,
  close: 'Close',
  sumProgress: (added, steps) => `${added} of ${steps}`,
  sumTabs: 'See the sum as',
  sumNumbers: 'Numbers',
  sumSquares: 'Squares',
  columnsOf,
  squaresLabel: (columns, size, total) => `${columnsOf(columns, size)}: ${total}`,
  addColumn: (size) => `Add another column of ${size}`,
  removeColumn: (size) => `Remove a column of ${size}`,
};
