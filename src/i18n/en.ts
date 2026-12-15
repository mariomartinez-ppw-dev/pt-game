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
  viewAsSum: 'View as a sum',
  addGroup: 'Add a group',
  removeGroup: 'Remove a group',
  swap: (row, col) => `Swap: ${col} × ${row}`,
  close: 'Close',
  sumProgress: (added, groups) => `${added} of ${groups}`,
};
