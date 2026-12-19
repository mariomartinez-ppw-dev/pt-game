// Reference locale. Spanish UI uses the impersonal infinitive register ("Tocar").
const groupsOf = (groups: number, size: number) =>
  `${groups} ${groups === 1 ? 'grupo' : 'grupos'} de ${size}`;

const addedTimes = (term: number, times: number) =>
  `${term} sumado ${times} ${times === 1 ? 'vez' : 'veces'}`;

/** The palette's colors (GDD §5.1), in order: color 1 is red. */
const COLORS = ['rojo', 'naranja', 'amarillo', 'verde', 'azul', 'morado', 'rosa', 'café'];

const columnsOf = (columns: number, size: number) =>
  `${columns} ${columns === 1 ? 'columna' : 'columnas'} de ${size} ${size === 1 ? 'cuadrado' : 'cuadrados'}`;

export const es = {
  appTitle: 'Tabla pitagórica',
  boardLabel: 'Tabla de multiplicar del 1 al 10',
  cornerLabel: 'Filas por columnas',
  hint: 'Tocar una casilla o deslizar una guía',
  offlineReady: 'Disponible sin conexión',
  rowOnly: (row: number) => `Fila del ${row}`,
  colOnly: (col: number) => `Columna del ${col}`,
  operation: (row: number, col: number, result: string) => `${row} × ${col} = ${result}`,
  factors: (row: number, col: number) => `${row} × ${col}`,
  /** Both orders of one operation, as in Swap and in Twins once shown. */
  bothOrders: (first: string, second: string) => `${first} · ${second}`,
  groupsOf,
  cellLabel: (row: number, col: number, result: string) => `${groupsOf(row, col)}: ${result}`,
  cellHidden: (row: number, col: number) => `${groupsOf(row, col)}: tapado`,
  cellHole: (row: number, col: number) => `${groupsOf(row, col)}: vacía`,
  menu: 'Menú',
  menuLabel: (mode: string) => `Menú: ${mode}`,
  modeTable: 'Tabla',
  modeTableHint: 'Buscar un resultado con las guías',
  modeSum: 'Suma',
  modeSumHint: 'Llegar al resultado sumando por la fila',
  sumEmpty: 'Tocar una casilla para verla como suma',
  modeCover: 'Tapar',
  modeCoverHint: 'Pensar el resultado antes de verlo',
  modeBuild: 'Construir',
  modeBuildHint: 'Armar la tabla con fichas',
  buildHint: 'Elegir una ficha y tocar su casilla',
  buildPlace: (value: number) => `Poner el ${value}: tocar una casilla`,
  tray: 'Fichas',
  stackLabel: (value: number, left: number) => `${value}, ${left === 1 ? 'queda 1' : `quedan ${left}`}`,
  buildCheck: 'Comprobar',
  takeApart: 'Desarmar',
  buildCheckedSome: 'Algunas fichas volvieron a la bandeja',
  buildCheckedAll: 'Todas las fichas se quedaron en su lugar',
  buildTakenApart: 'Todas las fichas volvieron a la bandeja',
  reveal: 'Revelar',
  randomQuestion: 'Otra al azar',
  coverEmpty: 'Tocar una casilla y pensar su resultado',
  coverNext: 'Mover una guía para otra pregunta',
  modeSwap: 'Intercambiar',
  modeSwapHint: '¿Qué pasa si se cambia el orden?',
  swapEmpty: 'Tocar una casilla para ver el intercambio',
  swapSameSum: 'Al cambiar el orden, es la misma suma',
  modeTwins: 'Gemelas',
  modeTwinsHint: '¿Dónde se repite un número?',
  twinsQuestion: (row: number, col: number, result: string) =>
    `${row} × ${col} = ${result}. ¿Hay otro ${result} en la tabla?`,
  twinsSearch: 'Tocar casillas para buscarlo',
  curiosityShow: 'Mostrar',
  curiosityNext: 'Otra pregunta',
  twinsAcross: 'Al otro lado de la diagonal, a la misma distancia',
  twinsOnDiagonal: 'Está en la diagonal: es su propia gemela',
  twinsMore: '¿Pasa con otros números? Tocar una casilla',
  twinCell: (label: string) => `${label}, gemela`,
  triedCell: (label: string) => `${label}, ya buscada`,
  modeDiagonal: 'Diagonal',
  modeDiagonalHint: '¿Qué forma tienen los números de la diagonal?',
  diagonalQuestion: (row: number, col: number, result: string) =>
    `${row} × ${col} = ${result}. Llenando desde 1 × 1 hasta aquí, ¿qué figura se forma?`,
  diagonalChange: 'Tocar otra casilla para cambiar la pregunta',
  diagonalSquare: (n: number, result: string) =>
    n === 1
      ? 'Un cuadrado de 1 por 1: el 1 también es un número cuadrado'
      : `${result} cuadrados forman un cuadrado de ${n} por ${n}: por eso el ${result} es un número cuadrado`,
  diagonalRectangle: (row: number, col: number, result: string) =>
    `${result} ${result === '1' ? 'cuadrado forma' : 'cuadrados forman'} un rectángulo de ${row} por ${col}`,
  diagonalGrew: (before: string, added: number, result: string) => `${before} + ${added} = ${result}: la L tiene ${added} casillas`,
  diagonalShrank: (result: string, removed: number, after: string) => `${result} − ${removed} = ${after}: la L tiene ${removed} casillas`,
  diagonalMore: '¿Y fuera de la diagonal? Tocar una casilla',
  grow: 'Crecer',
  shrink: 'Achicar',
  foldPrint: 'Imprimir para doblar',
  foldTitle: 'Imprimir para doblar',
  foldText: (result: string) =>
    `Doblar por la línea punteada y mirar contra una ventana. ¿Sobre qué número cae el ${result} marcado?`,
  foldTip: 'A contraluz se ve mejor con papel delgado y una ventana con luz.',
  foldTextPair: (result: string) =>
    `Doblar por la línea punteada y mirar contra una ventana. ¿Cae un ${result} marcado sobre el otro?`,
  foldTextRow: (row: number) =>
    `Doblar por la línea punteada y mirar contra una ventana. ¿Cae la fila del ${row} sobre la columna del ${row}?`,
  foldMark: 'Marcar',
  foldOnePair: 'Una pareja',
  foldWholeRow: 'Toda la fila',
  foldPreview: (row: number, col: number) =>
    row === col
      ? `Vista previa de la hoja para doblar, con ${row} × ${col} marcado`
      : `Vista previa de la hoja para doblar, con ${row} × ${col} y ${col} × ${row} marcados`,
  foldPreviewRow: (row: number) => `Vista previa de la hoja para doblar, con la fila y la columna del ${row} marcadas`,
  modePaint: 'Pintar',
  modePaintHint: 'Decorar la tabla con colores',
  sectionUnderstand: 'Entender el resultado',
  sectionCuriosities: 'Curiosidades',
  sectionWorkshop: 'Taller',
  share: 'Compartir',
  linkCopied: 'Enlace copiado',
  shareFailed: 'No se pudo compartir el enlace',
  settings: 'Ajustes',
  language: 'Idioma',
  languageAuto: 'Según el dispositivo',
  addedTimes,
  sumLabel: (term: number, times: number, total: string) => `${addedTimes(term, times)}: ${total}`,
  addTerm: (term: number) => `Sumar otro ${term}`,
  removeTerm: (term: number) => `Quitar un ${term}`,
  close: 'Cerrar',
  sumProgress: (added: number, steps: number) => `${added} de ${steps}`,
  sumTabs: 'Ver la suma como',
  sumNumbers: 'Números',
  sumSquares: 'Cuadrados',
  columnsOf,
  squaresLabel: (columns: number, size: number, total: string) => `${columnsOf(columns, size)}: ${total}`,
  addColumn: (size: number) => `Agregar otra columna de ${size}`,
  removeColumn: (size: number) => `Quitar una columna de ${size}`,
  colors: 'Colores',
  colorName: (color: number) => COLORS[color - 1] ?? COLORS[0],
  eraser: 'Goma',
  mirror: 'Espejo',
  paintedCell: (label: string, color: string) => `${label}, ${color}`,
  paintAll: 'Pintar toda la tabla',
  eraseAll: 'Borrar toda la tabla',
  paintRow: (row: number) => `Pintar la fila del ${row}`,
  eraseRow: (row: number) => `Borrar la fila del ${row}`,
  paintCol: (col: number) => `Pintar la columna del ${col}`,
  eraseCol: (col: number) => `Borrar la columna del ${col}`,
  undo: 'Deshacer',
  myTables: 'Mis tablas',
  newTable: 'Nueva tabla',
  tableNumber: (n: number, total: number) => `Tabla ${n} de ${total}`,
  duplicateTable: (n: number) => `Duplicar la tabla ${n}`,
  deleteTable: (n: number) => `Eliminar la tabla ${n}`,
  cancel: 'Cancelar',
  print: 'Imprimir',
  printName: 'Nombre (opcional)',
  printCopies: 'Copias por hoja',
  printTitle: (name: string) => (name ? `Tabla pitagórica de ${name}` : 'Tabla pitagórica'),
  printPreview: (title: string) => `Vista previa de la hoja: ${title}`,
  printTip: 'Si no salen los colores, activar «Gráficos de fondo» en las opciones de impresión.',
  delete: 'Eliminar',
};

export type Strings = typeof es;
