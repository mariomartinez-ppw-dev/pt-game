import type { Strings } from './es';

const groupsOf = (groups: number, size: number) =>
  `${groups} ${groups === 1 ? 'group' : 'groups'} of ${size}`;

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
  menu: 'Menu',
  menuLabel: (mode) => `Menu: ${mode}`,
  modeTable: 'Table',
  modeTableHint: 'Find a result with the guides',
  modeSum: 'Sum',
  modeSumHint: 'Build the result by adding groups',
  sumEmpty: 'Tap a cell to see it as a sum',
  settings: 'Settings',
  language: 'Language',
  languageAuto: 'Device language',
  addGroup: 'Add a group',
  removeGroup: 'Remove a group',
  swap: (row, col) => `Swap: ${col} × ${row}`,
  close: 'Close',
  sumProgress: (added, groups) => `${added} of ${groups}`,
};
