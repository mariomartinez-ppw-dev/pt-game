# Tabla pitagórica · Laboratorio de multiplicación

Una aplicación web (PWA) para que niños de primaria exploren la multiplicación sobre la tabla pitagórica, solos o acompañados por un adulto. La pregunta que la guía es: **¿cómo se obtiene el resultado de una multiplicación?**

**Probarla:** https://mariomartinez-ppw-dev.github.io/pt-game/

Funciona en teléfonos, tabletas y computadoras, en español e inglés, con tema claro y oscuro. Se puede instalar desde el navegador.

## Principios

- Sin anuncios, rastreadores, cuentas, analítica ni recopilación de datos. Lo que se guarda (preferencias, dibujos y la construcción de Construir) se queda en el dispositivo.
- Funciona sin conexión después de la primera carga.
- Sin puntos, rachas, cronómetros, música ni tutoriales obligatorios.
- Abre directamente en la tabla. Todo lo demás se elige en el menú, una modalidad a la vez.
- Todo lo que se arrastra también se puede hacer tocando y con el teclado.

## Qué se puede hacer

**Entender el resultado**

- **Tabla:** una regla y una guía marcan la fila y la columna. En el cruce está el resultado.
- **Suma:** 4 × 6 como 4 + 4 + 4 + 4 + 4 + 4, recorriendo la fila; la pestaña Cuadrados lo muestra como un rectángulo.
- **Tapar:** el resultado queda tapado hasta revelarlo.
- **Construir:** la tabla aparece vacía y se reconstruye con fichas. Toda la tabla o la tabla de un número.

**Curiosidades**

- **Intercambiar:** 4 × 6 y 6 × 4 llegan al mismo resultado.
- **Gemelas:** la tabla es un espejo. Incluye una hoja para imprimir y doblar.
- **Diagonal:** por qué los números cuadrados son cuadrados.

**Taller**

- **Pintar:** decorar la tabla, guardar los dibujos e imprimirlos.

## Desarrollo

Vite y TypeScript, sin framework. Requiere Node.js.

```sh
npm install          # si falla con npm 10.9: npx -y npm@11 install
npm run dev -- --host   # servidor de desarrollo, accesible desde el teléfono en la red local
npm test             # pruebas (Vitest)
npm run build        # compilación de producción, con comprobación de tipos
npm run preview      # vista previa en http://localhost:4173/pt-game/
```

El service worker (uso sin conexión) solo existe en la compilación de producción.

Cada push a `main` ejecuta las pruebas, compila y publica en GitHub Pages.

## Documentación

- [GDD.md](GDD.md): visión, diseño, decisiones y plan de entregas.
- [CLAUDE.md](CLAUDE.md): convenciones de código y arquitectura.

## Licencia

[MIT](LICENSE)
