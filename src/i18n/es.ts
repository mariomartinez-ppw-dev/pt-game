// Reference locale. Spanish UI uses the impersonal infinitive register ("Tocar").
export const es = {
  appTitle: 'Tabla pitagórica',
  boardLabel: 'Tabla de multiplicar del 1 al 10',
  cornerLabel: 'Filas por columnas',
  hint: 'Tocar una casilla o deslizar una guía',
  offlineReady: 'Disponible sin conexión',
  rowOnly: (row: number) => `Fila del ${row}`,
  colOnly: (col: number) => `Columna del ${col}`,
  operation: (row: number, col: number, result: string) => `${row} × ${col} = ${result}`,
  cellLabel: (row: number, col: number, result: string) =>
    `${row} ${row === 1 ? 'grupo' : 'grupos'} de ${col}: ${result}`,
};

export type Strings = typeof es;
