# CLAUDE.md

Guía para trabajar en este repositorio. La visión del producto, las decisiones y el plan de entregas están en **GDD.md**. Léelo antes de proponer o implementar cualquier cosa. La sección 9 (registro de decisiones) indica qué está acordado, qué está propuesto y qué sigue pendiente.

## Qué es

Una PWA educativa basada en la tabla pitagórica de multiplicación: un laboratorio para que niños de primaria exploren la multiplicación sobre un único tablero manipulable. Los padres y docentes la usan para acompañarlos. El ciclo central es: elegir → anticipar → comprobar → explicar.

## Principios innegociables

- Sin anuncios, rastreadores, cuentas, analítica, notificaciones ni recopilación de datos.
- Funciona sin conexión después de la primera carga. Sin fuentes, CDN ni servicios externos en tiempo de ejecución (se usan fuentes del sistema).
- Sin gamificación: ni puntos, ni rachas, ni cronómetros, ni música, ni tutoriales obligatorios.
- La app abre directamente en la tabla. Única excepción (0.16): la **portada**, solo en la primera visita a la dirección sin ruta, nunca en la app instalada ni con un enlace con ruta; un solo botón, «Entrar», y no vuelve (GDD §2.1). Divulgación progresiva: la interfaz no se satura y las herramientas se descubren de forma natural.
- **La pantalla principal es la tabla con las guías, y nada más.** Toda función para explorar es una modalidad opcional del menú, una a la vez, y la app siempre empieza en Tabla. No agregues botones a la pantalla principal: solo existe el botón del menú, arriba a la derecha; los ajustes son la última entrada del menú (GDD §2.2). La portada no cuenta como pantalla principal: se ve una vez y después solo desde «Acerca de» en el menú.
- **La inquietud original manda: saber cómo se obtiene el resultado de una multiplicación.** Las modalidades se agrupan en tres secciones del menú (GDD §1): **Entender el resultado** (Tabla, Suma, Tapar, Grupos…: cómo se obtiene un resultado concreto), **Curiosidades** (propiedades: Intercambiar, Mismo resultado, Múltiplos…) y **Taller** (pintar la tabla e imprimirla). Prioridad: Entender, luego Taller; las curiosidades, de una en una y según la prueba real. Al proponer algo nuevo, decir en qué sección va.
- Toda acción de arrastre tiene una alternativa por toque y por teclado. Nada depende solo del color, el sonido, la vibración o los gestos con varios dedos.
- **La evidencia de uso real (GDD §1.1) tiene prioridad sobre las suposiciones del diseño.**

## Forma de trabajo

- Iteraciones pequeñas que se puedan ejecutar. En cada una:
  1. Explicar el alcance.
  2. Señalar las decisiones técnicas.
  3. Implementar **solo** lo acordado.
  4. Verificar.
  5. Explicar cómo probarlo localmente.
  6. Resumir los cambios.
  7. **Detenerse y esperar la aprobación** antes de seguir.
- No adelantar funciones de entregas futuras del GDD.
- Mantener una actitud crítica: si algo del GDD parece redundante, pedagógicamente dudoso o perjudicial para la experiencia, decirlo y argumentarlo. El GDD es un documento vivo. Al cerrar decisiones, actualizar su sección 9.
- La comunicación con el usuario y la documentación del proyecto (GDD.md, CLAUDE.md) van en **español**.

## Idioma del código

**Todo lo que forma parte del código va en inglés:** identificadores, nombres de archivos y carpetas, comentarios, nombres de las pruebas, mensajes de commit, claves de traducción y atributos `data-*`. Los únicos textos en español del código son las traducciones de `src/i18n/es.ts`.

## Interfaz bilingüe (español e inglés)

- No hay ningún texto visible escrito directamente en el código: tampoco en las etiquetas ARIA, `title` ni `alt`. Todos se toman de `src/i18n/`.
- `src/i18n/es.ts` es la referencia. `src/i18n/en.ts` se tipa contra ella para que TypeScript avise si falta una clave.
- Los textos que llevan valores son funciones: ``(a, b, p) => `${a} × ${b} = ${p}` ``. Sin librería de i18n.
- El idioma inicial es el del dispositivo (`navigator.language` que empieza por `es` → español; cualquier otro → inglés). Se actualiza `<html lang>`. En los ajustes (engranaje) se elige Español, English o «Según el dispositivo»; la elección se guarda como preferencia y se aplica al instante, sin recargar. Por eso los componentes reciben los textos (`t`) en cada `render`/`update` y no los fijan al crearse. Cada idioma se nombra en sí mismo («Español», «English»).
- La convención «fila = grupos» se mantiene en los dos idiomas («4 grupos de 6», «4 groups of 6»), salvo en Suma, que recorre la fila (GDD §3.2).
- Registro del español: **infinitivo impersonal** («Tocar una casilla»), sin tú ni vos.

## Tema claro y oscuro

- La app sigue el tema del dispositivo (`prefers-color-scheme`). En la primera versión no hay selector manual.
- Los colores se definen una sola vez como variables CSS en `:root` con `light-dark()`, y se declara `color-scheme: light dark`. El resto del CSS solo usa esas variables; ningún color va escrito directamente.
- `<meta name="theme-color">` lleva una variante para cada tema.
- Cada elemento visual (guías translúcidas, marco de selección, patrones, casillas atenuadas) se comprueba con buen contraste **en los dos temas**. El color nunca es la única forma de distinguir algo.

## Stack

Vite, TypeScript (strict), HTML semántico, CSS Grid, SVG cuando haga falta, Pointer Events, PWA y `localStorage`. **Sin framework.** Cada dependencia nueva se justifica y se acuerda primero. Las actuales son `vitest` y `vite-plugin-pwa`, ambas solo de desarrollo. Una librería en la app publicada solo entra si simplifica de verdad: se justifica, se acuerda, va incluida en la compilación (nunca desde un CDN, así funciona sin conexión) y se carga solo donde se usa, con `import()` dinámico. La única es **Matter.js** (`matter-js`, MIT), para la física de Construir: un fragmento aparte que `src/tumble.ts` importa al entrar en Construir; el service worker lo precarga como el resto.

Diseño mobile-first para teléfono, tableta y escritorio. En la primera versión la tabla siempre cabe entera en la pantalla, sin zoom.

## Arquitectura

Las capas están separadas:

- **Matemática** (`src/math.ts`): funciones puras, sin DOM. Cada producto se calcula a partir de sus dos factores reales, nunca de una posición visual.
- **Estado** (`src/state.ts`): un objeto plano, acciones y suscriptores. Sin librería.
- **`cellView(state, r, c)`**: la única fuente de lo que se muestra en cada casilla. La tabla, la franja de resultado, las etiquetas ARIA y las explicaciones leen el producto **solo** a través de este selector, así un resultado tapado no se filtra nunca por otra vía.
- **Modalidades** (`mode` en el estado; menú en `src/menu.ts`, con las tres secciones como datos; paneles en `src/sum.ts`, `src/cover.ts`, `src/buildPanel.ts` (lógica en `src/build.ts`), `src/swap.ts`, `src/twins.ts`, `src/diagonal.ts` y `src/paint.ts`; impresión en `src/print.ts`): una a la vez; `initialState` siempre empieza en `'table'` y la modalidad no se guarda (solo la dirección la lleva, ver Rutas). En `'sum'` la tarjeta se abre sola al haber dos guías. Los ajustes (`src/settings.ts`) solo guardan preferencias.
- **Presentación** (`src/board.ts` y otros): el DOM se crea una sola vez y después se actualizan atributos `data-*`. El aspecto lo resuelve el CSS. Sin DOM virtual ni re-renderizado completo.
- **Instrumentos** (`src/guides.ts` y `src/brush.ts`): convierten Pointer Events y teclado en acciones. En `'paint'` las guías no actúan y el pincel toma el tablero.
- **Rutas** (`src/route.ts`, GDD §2.4): la modalidad y la operación viajan en la dirección con almohadilla (`#sum/7x6`, `#sum/7x`, `#cover`; la Tabla sin guías no lleva ruta; Pintar es solo `#paint`). `parseRoute`, `formatRoute` y `openRoute` son puras; la conexión con `location` e `history` está en `src/main.ts`. Cambiar de modalidad crea una entrada en el historial; mover las guías la reemplaza; durante «Otra al azar» no se escribe. Un enlace nunca revela: no viajan `sum`, `revealed` ni `shown`. Una ruta inválida abre la Tabla. La app instalada abre en Tabla porque su dirección de inicio no lleva ruta. «Compartir» (`src/share.ts`) es un botón redondo con icono en el menú, en una fila centrada con «Acerca de» y «Ajustes» (último): hoja de compartir del sistema o, si no existe, copiar el enlace; solo envía el título y el enlace.
- **Preferencias** (`src/prefs.ts`): se guardan aparte, en `localStorage` con versión: el idioma, el nombre del título impreso y `welcomed` (la portada ya se pasó). El estado de exploración no se guarda.
- **Portada** (`src/welcome.ts`, GDD §2.1): `shouldWelcome(welcomed, hash, standalone)` es pura. La ilustración (`src/welcome.svg`, niños de Recraft con la tabla de 1 a 10 redibujada) va **dentro de la página**, cargada aparte con `import('./welcome.svg?raw')` la primera vez que se muestra; sus colores (`--ink`, `--paper` sobre `--fg` y `--bg`) y los estados del acertijo (`placed`, `solved`) están en `src/styles.css`. Las copias que hace `<use>` no reciben los selectores de la página: los niños toman la tinta del `fill` de los `<use>`. Mientras la portada está visible, `.app` queda oculta: los atajos globales no actúan (`el.closest('[hidden]')`), un cambio de dirección la cierra y el aviso «Disponible sin conexión» espera a «Entrar». Desde «Acerca de» (botón redondo «i» del menú, entre Compartir y Ajustes) el botón dice «Volver» (también Escape) y deja todo como estaba. Acertijo: tocar el 28 del niño que duda (el hueco siguiente es 4 × 7) lo saca de su mano y lo lleva al hueco; al llegar, el niño sonríe y aparece la dedicatoria al pie (`t.dedication`, en español en los dos idiomas). El 24 y el 32 no hacen nada. La vista previa al compartir (`public/og.png`) sale de `assets/og.svg` capturado con un navegador (ImageMagick no lo dibuja).
- **Obras del Taller** (`src/workshop.ts`): una de las dos excepciones. Los dibujos se guardan solos en `localStorage` (`pt-game:drawings`, con versión), nunca salen del dispositivo y viven fuera del estado de exploración.
- **Construcción** (Construir, desde la 0.15.1): la otra excepción. Se guarda sola **una** construcción Libre en `localStorage` (`pt-game:build`, con versión), sin versiones ni galería. «Tabla del n» no se guarda.

Evita la sobreingeniería. No crees abstracciones (registros, plugins, jerarquías) hasta que haya tres casos reales. Empieza con archivos planos en `src/` y crea carpetas cuando haya varios archivos del mismo tipo.

## Convenciones del dominio

- Factores del 1 al 10 (`SIZE` es una constante).
- **Primer factor = fila, segundo factor = columna.** La fila indica cuántos grupos hay y la columna cuántos elementos tiene cada grupo. Se respeta en explicaciones, recorridos y ARIA. La escuela lee «7 × 6» como «7 grupos de 6» (GDD §1.1, observación 4); así lo dicen las etiquetas ARIA.
- Ver como suma (GDD §3.2): es la modalidad `'sum'` del menú. La suma **recorre la fila** (acordado en la 0.8.2), como se recita la tabla: 3 × 4 = 3 + 3 + 3 + 3 (3, 6, 9, 12), «3 sumado 4 veces». `sum` cuenta los pasos (0..`col`). Empieza en cero. Mover una guía la reinicia a cero, porque es una pregunta nueva. La tarjeta no tiene «Intercambiar»: es una curiosidad aparte. Las casillas recorridas las marca `cellView` (`visited`: fondo, negrita y punto). El total se lee de la tabla a través de `cellView`, no se calcula aparte.
- Pestañas de Suma (GDD §3.4): **Números | Cuadrados** (`sumShape` en el estado). Siempre empieza en `'numbers'`, no se guarda y vuelve a Números al elegir la modalidad. Cambiar de pestaña conserva el paso; mover una guía lo reinicia y conserva la pestaña. En Cuadrados, `cellView` marca `square` en el rectángulo de 1 × 1 hasta la casilla del paso (columna a columna): cuadrado lleno en vez del número, salvo en la fila recorrida, que conserva el subtotal.
- Tapar (GDD §3.3): modalidad `'cover'`. Solo se tapa el cruce de las guías hasta «Revelar» (`revealed` en el estado); mover una guía vuelve a taparlo. `cellView` devuelve `hidden` y el texto «?», así que la tabla, la franja y ARIA nunca ven el producto. Su panel no tiene «Cerrar». «Otra al azar» (`src/roll.ts`) hace saltar las guías con posiciones reales (`rolling` en el estado) hasta una pregunta tapada distinta de la anterior; cualquier movimiento de guía que no venga del sorteo lo detiene. Sin puntaje ni rondas.
- Intercambiar (GDD §4.1): modalidad `'swap'`, en Curiosidades. Muestra las dos sumas completas (`swapView`), con títulos como en Suma («4 sumado 6 veces» y «6 sumado 4 veces»). En `cellView`, los dos recorridos llegan al mismo cruce: `swapPath` `'a'` es la fila `row` (como Suma, marca ●), `'b'` es la columna `col` (marca ◆) y `'ab'` es el cruce (las dos marcas). No se marca el reflejo. Con factores iguales hay un solo recorrido, el de la fila. El resultado dice las dos operaciones, una sobre la otra, con su marca y los «=» alineados (`renderResult` en `src/result.ts`, `data-state='both'`); el lector de pantalla lee `t.bothOrders` («4 × 7 = 28 · 7 × 4 = 28»).
- Modelo de curiosidad (GDD §4): pregunta → buscar → comprobar («Mostrar») → otra pregunta → pintarlo. El patrón nunca se muestra solo al entrar.
- Las curiosidades con el modelo (`TAP_MODES`: `'twins'` y `'diagonal'`) comparten el panel `.curiosity` y el estado `shown` («Mostrar»). Las guías se guardan, como en Pintar: tocar (o Enter) elige o busca una casilla y las flechas mueven el foco.
- Gemelas (GDD §4.1.1): modalidad `'twins'`, en Curiosidades. Las guías se guardan, como en Pintar, y `row × col` es la casilla de la pregunta (con el marco del cruce). Solo se preguntan productos que aparecen dos veces (`twinQuestions`). Al buscar, `tapTwins` guarda las casillas tocadas (`tried`); «Mostrar» (`shown`) marca `twin` y `diagonal` en `cellView`, y desde entonces tocar una casilla la convierte en la pregunta. Flechas mueven el foco; Enter o Espacio tocan. Después de «Mostrar», un botón con el icono de imprimir abre «Imprimir para doblar» (`src/fold.ts`): `buildFoldSheet(row, col, t, extra)` arma una hoja carta con la tabla grande, la pregunta y su gemela en un círculo (con «Toda la fila», `wholeRow` marca además con cuadrados la fila y la columna del primer factor: al doblar, la fila cae sobre la columna; figuras simétricas sobre la diagonal, siempre la misma hoja para la misma pregunta) y la línea de doblez desde la esquina del papel (márgenes de arriba e izquierda iguales). Usa el mismo `#print-root` que Imprimir.
- Diagonal (GDD §4.1.2): modalidad `'diagonal'`, en Curiosidades. `row × col` es la casilla de la pregunta (al azar entre 2 × 2 y 9 × 9). Con `shown`, `cellView` marca `square` desde 1 × 1 hasta la casilla (aparecen columna a columna) y `diagonal` en toda la diagonal (la línea va por encima de los cuadrados); el control − / + (de 1 × 1 a 10 × 10) usa `growSquare` y `shrinkSquare`, un toque por paso, y deja en el estado `edge` (`'grow'` o `'shrink'`). `cellView` marca como `edge` la L del paso: la exterior del cuadrado al crecer o la que acaba de salir al achicar. La transición es la misma que en Cuadrados de Suma: al crecer, los cuadrados de la L crecen a la vez (sin el escalonado por columnas); al achicar, se van y los números vuelven con `fadeIn`. Es CSS, con alternativa para movimiento reducido. La línea de la diagonal es discontinua, en `--accent-b`, como en Gemelas, y se corta en el centro de cada casilla para no cruzar nunca un número (sobre los cuadrados sin número va entera). Fuera de la diagonal, la figura es un rectángulo.
- Construir (GDD §3.5): modalidad `'build'`, en Entender después de Tapar; ruta solo `#build`. La tabla empieza vacía y se reconstruye con fichas. Bandeja: una pila por valor distinto (42, en orden ascendente; 7 columnas en vertical, 8 en horizontal; fichas de 44 px, 40 px en pantallas pequeñas y, si aun así no cabe, solo la bandeja se desplaza, nunca la tabla); la altura de la pila dice cuántas quedan (ARIA «24, quedan 3») y una pila agotada deja su silueta discontinua. Validación **por valor**: un 24 vale en cualquier hueco con producto 24. Colocar arrastrando o tocando pila y luego hueco, sin interruptor (`picked` en el estado; `pickStack` y `tapBuild`; una ficha por elección); teclado: flechas en la bandeja, Enter elige y lleva el foco a la tabla, Enter coloca, Escape suelta; tocar una ficha puesta la devuelve: vuela directo a su pila, sin caer (`flyBack` en `src/tumble.ts`; el panel lo detecta al ver desaparecer una sola ficha fuera de Comprobar y Desarmar). La franja dice qué hará el toque («Elegir una ficha…», «Poner el 24: tocar una casilla»). Las guías se guardan, como en Pintar. Arrastre en `src/tileDrag.ts`: imán al hueco **libre** más cercano (`nearestHole`, alcance de media casilla fuera de la tabla), nunca solo al correcto; la ficha flota sobre el dedo y se asienta cerca del hueco; el destino (`aim` en el estado) lo marcan las guías (`cellView`) y la franja («4 × 6», sin producto). Si la bandeja se desplaza (`data-scrolls`), un deslizamiento vertical rápido la desplaza y apoyar el dedo 180 ms levanta la ficha; apoyar y levantar sin mover es un toque. Al colocar, dos trazos recorren los bordes de la casilla desde la esquina superior izquierda hasta la opuesta, igual para acierto y error (`traceCells` en `src/motion.ts`; `board.ts` lo dispara cuando un hueco recibe una ficha en Construir). Sin aviso inmediato: «Comprobar» levanta y hace temblar todas (menos de 0,5 s) y caen con física solo las equivocadas, que vuelven a su pila; sin rojo ni ✕. «Desarmar» (no «Deshacer») confirma en su propio lugar, que se divide en un botón rojo «Desarmar» y un × (`.build-confirming`); «Comprobar» queda atenuado; el botón rojo ignora los toques `CONFIRM_GUARD_MS` (400 ms) para que un doble toque no desarme; luego tira todas. En horizontal, la bandeja nunca baja de una fila de fichas, para que la página no se desplace con la barra del navegador visible. Física en `src/tumble.ts` (Matter.js cargada al entrar en Construir): el estado cambia primero y lo que cae son copias por encima (`aria-hidden`); `carry` del panel cuenta las fichas en la mano o en el aire, para la altura de las pilas. Cambiar de modalidad detiene la animación (`stopTumble`) y aplica el cambio. Con movimiento reducido, sin temblor ni física: las que salen se desvanecen en su casilla. Lo colocado está en el estado (`placed`: 100 valores en el orden de `cellIndex`, 0 = hueco; lógica pura en `src/build.ts`, acciones `placeTile`, `takeTile`, `checkTiles` y `takeApart`), se conserva al cambiar de modalidad y `src/main.ts` lo guarda. `cellView` en `'build'` muestra un hueco (`hole`, ARIA «vacía») o el valor de la ficha puesta, **nunca** el producto real; `summarize` devuelve `'none'`, así la franja no muestra la operación guardada. «Tabla del n» (píldora «Libre | Tabla del…», `buildKind`): `setBuildKind('row')` deja `buildRow` en null y el panel muestra los números del 1 al 10 en lugar de la bandeja; `chooseRow(n)` abre la fila n vacía. Sus fichas van en `rowPlaced` (nunca se guarda; se vacía al cambiar de n o al volver a tocar la opción) y `placed` (Libre) no se toca. `boardTiles(state)` y `holeRows(state)` dan las fichas y las filas con huecos de la construcción en uso; las funciones de `src/build.ts` reciben esas filas (`Rows`, todas por defecto). Si «Comprobar» encuentra la fila n completa y sin errores, los dos trazos recorren toda la fila (`board.traceRow`, `traceCells` con `ROW_TRACE_MS`), nunca al poner la última ficha. Fuera de la fila n, `cellView` marca `blank` (sin hueco ni texto; ARIA «4 grupos de 6»), y el encabezado de la fila n queda activo. Elegir la modalidad vuelve a Libre. Sin sonido.
- El menú muestra siempre las tres secciones. El Taller tiene una sola modalidad, Pintar: imprimir es un botón de su panel, no una entrada del menú.
- Pintar (GDD §5.1 y §5.2): modalidad `'paint'`. `cellView` no marca fila, columna ni cruce (no hay guías), y la operación se conserva para las demás modalidades. Tocar pinta una casilla; arrastrar pinta en cualquier dirección; el encabezado pinta su fila o columna; la esquina (bote) pinta toda la tabla; la goma borra igual. «Espejo» (interruptor debajo de la goma, no se guarda) refleja lo pintado entre las columnas 5 y 6, en los dos sentidos (`mirrorTargets`), y muestra el eje discontinuo. «Deshacer» revierte acciones completas (un arrastre es una). «Nueva» (un +, apagado si la tabla está en blanco) empieza una tabla en blanco, y «Deshacer» justo después vuelve a la anterior. El panel es el mismo en las dos orientaciones, con botones de 44 px (la tabla es la protagonista; no se agrandan en horizontal): colores en dos filas de cuatro, la goma al final de la primera y el Espejo debajo; abajo, en las columnas de la paleta, Deshacer solo y, tras una columna vacía, Nueva, Mis tablas e Imprimir. Los encabezados nunca se pintan. Sin «Borrar todo». «Mis tablas» (`src/gallery.ts`): diálogo con «Nueva tabla» y miniaturas sin nombre, de la más reciente a la más antigua; abrir, duplicar y eliminar. Eliminar confirma en la misma tarjeta (sin diálogo sobre diálogo): «Eliminar» aparece en el centro de la tarjeta y la ✕ queda donde estaba el bote, para que un doble toque cancele. Al entrar a Pintar se abre la última tabla abierta; una tabla en blanco no entra en la galería.
- Imprimir (GDD §5.3): botón del panel de Pintar que abre un diálogo de preparación, nunca imprime la pantalla. Debajo de la paleta, Deshacer, Nueva, Mis tablas e Imprimir son solo iconos (con nombre accesible). `buildSheet(cells, title, copies)` arma la hoja carta: de 1 a 4 copias de un cuarto de hoja (título y tabla con colores y productos, vía `cellView`), con líneas de corte, en unidades `cqw`, así la vista previa y el papel son la misma hoja. No hay tabla grande. En `@media print` solo se ve `#print-root`: carta, siempre en claro, con `print-color-adjust: exact`.
- Las modalidades se cambian **solo desde el menú**: ningún panel tiene «Cerrar».
- Todo panel de modalidad (`.sum`, `.cover`, `.swap`, `.curiosity`, `.paint` y los que vengan) es una barra pegada al borde inferior, de lado a lado y redondeada solo arriba (las dos esquinas, también en horizontal), con relleno para la barra de gestos (regla común al final de `src/styles.css`; GDD §2.2).
- En horizontal (GDD §2.1), la franja de resultado se reparte en la columna derecha (`display: contents`): nombre de la modalidad y menú arriba, el resultado grande y centrado en el espacio libre, y el panel abajo.
- Toda píldora (selector de opciones) usa `createSegmented` de `src/segmented.ts`: la píldora se desliza entre opciones y se arrastra con el dedo como un interruptor (se queda en la más cercana); también responde al toque y a las flechas. Con movimiento reducido, sin transición (GDD §2.2, regla 11). Las animaciones solo responden a una acción y usan `fadeIn` de `src/motion.ts` o CSS, siempre con alternativa para `prefers-reduced-motion`.
- Todo diálogo (`<dialog class="sheet">`) usa `createSheetHead` de `src/sheet.ts`: título y botón «×» (nombre accesible `t.close`); también se cierra con Escape o tocando fuera.
- Instrumento base (GDD §3.1): una regla horizontal fija sobre una fila y una guía vertical que avanza casilla por casilla y se puede arrastrar desde cualquier punto de su banda. Tocar una casilla coloca las dos a la vez. Con una sola guía nunca se inventa el segundo factor.

## Comandos

- `npm install`: con npm 10.9 falla un error interno de npm al resolver los peers opcionales de Vitest 5. Si ocurre, usar `npx -y npm@11 install`.
- `npm run dev -- --host`: servidor de desarrollo, accesible desde el teléfono en la red local.
- `npm test`: Vitest (funciones puras: matemática, estado, textos).
- `npm run typecheck`: TypeScript 7 (`tsc --noEmit`).
- `npm run build` y `npm run preview`: compilación de producción, con comprobación de tipos. La vista previa se sirve en `http://localhost:4173/pt-game/`, igual que en GitHub Pages. El service worker solo existe en producción; en `npm run dev` no se registra.
- Para probar la PWA sin conexión, usar la compilación (vista previa o el sitio publicado). Ojo: `vite preview` responde `index.html` con código 200 a cualquier archivo que no existe, así que no sirve para probar actualizaciones incompletas. Para eso hace falta un servidor estático que responda 404.

## Publicación

- Repositorio público: https://github.com/mariomartinez-ppw-dev/pt-game (licencia MIT).
- Cada push a `main` ejecuta `.github/workflows/deploy.yml`: `npm ci`, pruebas, compilación y publicación en https://mariomartinez-ppw-dev.github.io/pt-game/. Si algo falla, no se publica.
- En este repositorio, git usa el correo anónimo de GitHub. No subas datos personales: el repositorio es público.

## PWA

- Iconos: `public/icon.svg` es la fuente. Los PNG (`pwa-192`, `pwa-512`, `maskable-512` y `apple-touch-icon`) se generan con ImageMagick (`convert -density 384 …`). Usar colores sólidos, porque ImageMagick ignora `fill-opacity`. La versión *maskable* mantiene el contenido dentro del 80 % central.
- Las actualizaciones se aplican solo cuando la app pasa a segundo plano (`src/pwa.ts`). No hay que recargar la página mientras se usa.

## Verificación

Antes de dar por terminada una entrega, recorre las comprobaciones de GDD §8 que le correspondan. Como mínimo:

- Pruebas de las funciones matemáticas y de `cellView` (los 100 productos y el intercambio de factores).
- Revisar la interfaz en español y en inglés, con tema claro y con tema oscuro.
- Probar con un dedo y con teclado. Los botones usan `touch-action: manipulation` para que dos toques rápidos no se tomen como zoom.
- Probar en vertical y en horizontal.
- Desde la entrega 0.2, probar en modo avión.
