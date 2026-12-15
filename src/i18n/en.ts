import type { Strings } from './es';

export const en: Strings = {
  appTitle: 'Multiplication table',
  boardLabel: 'Multiplication table from 1 to 10',
  cornerLabel: 'Rows times columns',
  hint: 'Tap a cell or slide a guide',
  offlineReady: 'Available offline',
  rowOnly: (row) => `Row ${row}`,
  colOnly: (col) => `Column ${col}`,
  operation: (row, col, result) => `${row} × ${col} = ${result}`,
  cellLabel: (row, col, result) =>
    `${row} ${row === 1 ? 'group' : 'groups'} of ${col}: ${result}`,
};
