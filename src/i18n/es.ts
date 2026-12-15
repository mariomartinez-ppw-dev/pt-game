// Reference locale. Spanish UI uses the impersonal infinitive register ("Tocar").
const groupsOf = (groups: number, size: number) =>
  `${groups} ${groups === 1 ? 'grupo' : 'grupos'} de ${size}`;

export const es = {
  appTitle: 'Tabla pitagórica',
  boardLabel: 'Tabla de multiplicar del 1 al 10',
  cornerLabel: 'Filas por columnas',
  hint: 'Tocar una casilla o deslizar una guía',
  offlineReady: 'Disponible sin conexión',
  rowOnly: (row: number) => `Fila del ${row}`,
  colOnly: (col: number) => `Columna del ${col}`,
  operation: (row: number, col: number, result: string) => `${row} × ${col} = ${result}`,
  groupsOf,
  cellLabel: (row: number, col: number, result: string) => `${groupsOf(row, col)}: ${result}`,
  menu: 'Menú',
  menuLabel: (mode: string) => `Menú: ${mode}`,
  modeTable: 'Tabla',
  modeTableHint: 'Buscar un resultado con las guías',
  modeSum: 'Suma',
  modeSumHint: 'Construir el resultado sumando grupos',
  sumEmpty: 'Tocar una casilla para verla como suma',
  settings: 'Ajustes',
  language: 'Idioma',
  languageAuto: 'Según el dispositivo',
  addGroup: 'Agregar un grupo',
  removeGroup: 'Quitar un grupo',
  swap: (row: number, col: number) => `Intercambiar: ${col} × ${row}`,
  close: 'Cerrar',
  sumProgress: (added: number, groups: number) => `${added} de ${groups}`,
};

export type Strings = typeof es;
