// Reference locale. Spanish UI uses the impersonal infinitive register ("Tocar").
const groupsOf = (groups: number, size: number) =>
  `${groups} ${groups === 1 ? 'grupo' : 'grupos'} de ${size}`;

const addedTimes = (term: number, times: number) =>
  `${term} sumado ${times} ${times === 1 ? 'vez' : 'veces'}`;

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
  cellHidden: (row: number, col: number) => `${groupsOf(row, col)}: tapado`,
  menu: 'Menú',
  menuLabel: (mode: string) => `Menú: ${mode}`,
  modeTable: 'Tabla',
  modeTableHint: 'Buscar un resultado con las guías',
  modeSum: 'Suma',
  modeSumHint: 'Llegar al resultado sumando por la fila',
  sumEmpty: 'Tocar una casilla para verla como suma',
  modeCover: 'Tapar',
  modeCoverHint: 'Pensar el resultado antes de verlo',
  reveal: 'Revelar',
  coverEmpty: 'Tocar una casilla y pensar su resultado',
  coverNext: 'Mover una guía para otra pregunta',
  modeSwap: 'Intercambiar',
  modeSwapHint: '¿Qué pasa si se cambia el orden?',
  swapEmpty: 'Tocar una casilla para ver el intercambio',
  swapSameCell: 'Al cambiar el orden, es la misma casilla',
  modePaint: 'Pintar',
  modePaintHint: 'Decorar la tabla con colores',
  modePrint: 'Imprimir',
  modePrintHint: 'Llevarse la tabla en papel',
  comingSoon: 'Próximamente',
  sectionUnderstand: 'Entender el resultado',
  sectionCuriosities: 'Curiosidades',
  sectionWorkshop: 'Taller',
  settings: 'Ajustes',
  language: 'Idioma',
  languageAuto: 'Según el dispositivo',
  addedTimes,
  sumLabel: (term: number, times: number, total: string) => `${addedTimes(term, times)}: ${total}`,
  addTerm: (term: number) => `Sumar otro ${term}`,
  removeTerm: (term: number) => `Quitar un ${term}`,
  close: 'Cerrar',
  sumProgress: (added: number, steps: number) => `${added} de ${steps}`,
};

export type Strings = typeof es;
