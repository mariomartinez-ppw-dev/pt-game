# Tabla pitagórica · Laboratorio de multiplicación

Documento de diseño (GDD) · Borrador 0.15 · 19 de diciembre de 2026 · Nombre provisional  
PWA para teléfonos y tabletas · Español e inglés · Tema claro y oscuro · Uso individual o acompañado

> **Cómo leer este documento.** Es un documento vivo. Las decisiones tienen tres estados: **acordada** (confirmada), **propuesta** (recomendada, a la espera de confirmación) y **pendiente** (abierta). Cada estado se indica en el lugar donde aplica y se resume en la sección 9. La evidencia de uso real (sección 1.1) tiene prioridad sobre las suposiciones del resto del documento.

## 1. Experiencia que queremos crear

**La inquietud original:** saber cómo se obtiene el resultado de dos números que se multiplican. Todo lo que entra en la aplicación tiene que ayudar a responderla, o declararse como lo que es: una curiosidad o un juego creativo.

Un niño busca cuánto es 4 × 6. Desliza una guía hasta el 4 y otra hasta el 6. En el cruce lee 24. Al elegir **Suma** en el menú, construye 4, 8, 12… 24 recorriendo la fila del 4. Si quiere, cambia a la pestaña **Cuadrados** y ve la misma suma como seis columnas de cuatro cuadrados. Más tarde descubre, como curiosidad, que 6 × 4 también da 24. Otro día pinta la tabla a su gusto y la imprime.

La experiencia central consiste en **elegir, anticipar, comprobar y explicar**. El niño decide cuándo detenerse. Una consulta de cinco segundos es tan válida como una sesión completa de exploración.

### Tres secciones *(acordado, borrador 0.5)*

Las modalidades del menú se organizan en tres secciones, en este orden:

| Sección | Para qué sirve | Modalidades |
|---|---|---|
| **Entender el resultado** | Resolver la operación y ver de otra forma cómo se obtiene | Tabla, Suma (pestañas Números y Cuadrados), Tapar, Construir, División |
| **Curiosidades** | Propiedades y regularidades de la tabla: interesantes, pero no responden «¿cómo se obtiene?» | Intercambiar (conmutatividad), Gemelas (la tabla es un espejo), Diagonal (números cuadrados), Mismo resultado, Múltiplos, Comparar filas y columnas |
| **Taller** | Decorar la tabla con colores y llevársela impresa | Pintar (con «Mis tablas» e «Imprimir» en su panel) |

Criterio para clasificar una idea nueva: si ayuda a obtener o explicar **un** resultado concreto, va en Entender. Si muestra una propiedad de **muchos** resultados, va en Curiosidades. Si el niño la transforma a su gusto, va en Taller. Las ideas que no encajan se discuten antes de hacerlas.

Prioridad: primero Entender, después Taller y por último Curiosidades. Las curiosidades se suman de una en una y solo si la prueba real muestra que despiertan preguntas.

### Compromisos del producto

- Cero anuncios, rastreadores, cuentas, compras dentro de la sesión o notificaciones.
- Una vez preparada la aplicación, todas las actividades funcionan sin internet, incluida la impresión.
- Abrir directamente la tabla. Sin tutorial obligatorio, música de fondo, animaciones automáticas, puntos, rachas o cronómetro.
- **La pantalla principal es la tabla con las guías, y nada más.** Es lo que se usa la mayor parte del tiempo. Toda función es una modalidad opcional que se elige en el menú. La app siempre abre en la tabla, sin ninguna modalidad activa. *(Acordado, borrador 0.4. Única excepción desde la 0.16: la portada de la primera visita, sección 2.1.)*
- El adulto puede preparar una actividad y pasar el dispositivo al niño sin cambiar de perfil.
- La aplicación nunca exige responder una pregunta para seguir explorando.

### 1.1 Observaciones de uso real

**Observación 1 · Tabla de papel, niño de primaria.** Se le pidió 7 × 6. Explicó su método: apoya el dedo en la fila del 7 (el primer número que se le dice) y **cuenta casillas** a lo largo de la fila hasta llegar a la sexta. Dijo explícitamente que cuenta casillas: no suma en el camino ni se fija en los números que va pasando. Cuando tiene una regla o un lápiz, lo apoya sobre la fila y lo desliza hasta el otro número. Es el mismo método, con más seguridad que el dedo en un extremo. Sin regla, usa el dedo porque es lo que tiene a mano.

Conclusiones para el diseño:

- Trabaja en **dos pasos**, no con dos guías simultáneas: primero fija una fila y luego recorre esa fila.
- Lo que aporta la regla es **no perder la fila**. La guía horizontal tiene que ser estable y bien visible.
- Elige el segundo factor **contando casillas**. Una guía que avanza casilla por casilla le ayuda a contar. No hace falta mostrarle valores intermedios.
- Se desplaza **a lo largo de la fila**, no por el borde superior. La guía vertical tiene que poder arrastrarse desde cualquier punto de la banda.

**Observación 2 · Pruebas del adulto en el teléfono (0.3 a 0.5).** Cada entrega agregaba algo visible y la app empezaba a saturarse; de ahí el menú (§2.2). «Tapar» resultó divertido. Al revisar el plan de Patrones, varias funciones se percibieron como curiosidades más que como respuestas a la inquietud original; de ahí las tres secciones.

**Observación 3 · Tapar con el niño (0.7).** Al tocar «Revelar», su mirada se queda donde estaba el botón. Como ahí solo aparecía una indicación («Mover una guía para otra pregunta»), tenía que saltar a la tabla y buscar la casilla. Conclusión: el resultado revelado tiene que aparecer también donde el niño interactuó, aunque parezca redundante con la tabla y la franja.

**Observación 4 · Respuestas del padre (16/12/2026).**

- **Lectura escolar:** en la escuela, «7 × 6» se lee «7 grupos de 6». Así lo dicen las etiquetas de accesibilidad. La suma, en cambio, él la ve tal como está hecha: recorriendo la fila (7 + 7 + … seis veces). Por eso la Suma por la fila queda acordada (§3.2), e Intercambiar se alinea con ella (§4.1).
- **Estrategias:** se adapta. Con la tabla de papel cuenta casillas; con la app usa otras estrategias. No está atado a un solo método. El instrumento (regla y guía) no cambia, y el método de la observación 1 es una de sus estrategias, no la única.
- **Tamaño de las casillas:** no tiene problemas. Ganar algo de espacio sería bueno, pero **nunca con scroll**.
- **Intercambiar:** al adulto le costaba entenderlo. Marcaba columnas mientras la Suma recorría la fila. Se alinea en la 0.8.2.

**Observación 5 · El teléfono en horizontal y Pintar con el niño (19/12/2026).**

- **Horizontal:** el adulto, que había probado todo en vertical, encontró cómodo el teléfono en horizontal. Pero el espacio se desperdiciaba: el resultado quedaba arriba a la derecha y el centro de la columna, vacío. De ahí el ajuste de la 0.13 (§2.1).
- **Pintar:** al entrar, el niño busca un botón para **empezar un dibujo nuevo**; hoy tiene que abrir «Mis tablas». De ahí «Nueva» en el panel, que se deshace con «Deshacer» si se toca por error (§5.1).

**Observación 10 · Diagonal frente a Cuadrados (19/12/2026).**

- **Diagonal:** en la pestaña Cuadrados de Suma, al pulsar «+» o «−» los cuadrados crecen o se van y los números vuelven con un leve salto. Se ve más limpio y natural que la L de Diagonal, que primero aparece como un recuadro de otro color y después se rellena. Se pide la misma transición en las dos, por uniformidad y porque tiene menos ruido y explica igual su intención (§4.1.2).

**Observación 9 · Revisión de la 0.14.2 en el teléfono (19/12/2026).**

- **Pintar en horizontal:** con los botones de 56 px, el panel destaca más que la tabla; en el teléfono los botones quedan casi del tamaño de las casillas. La tabla debe ser la protagonista (§5.1).

**Observación 8 · Revisión de la 0.14.1 (19/12/2026).**

- **Diagonal:** la solución final gusta; el momento de los bordes puede ser un poco más rápido. La línea de la diagonal se dibujaba sobre los números de la diagonal (64, 81, 100), y en Gemelas también los cruzaba (§4.1.1).
- **Pintar en horizontal:** queda mucho espacio vacío sobre el panel (§5.1).

**Observación 7 · Revisión de la 0.14 (19/12/2026).**

- **Diagonal:** pulsar dos veces para avanzar o retroceder no se siente bien. Se prefiere un toque por paso, con una animación breve que resalte la L y otra que confirme que el cuadrado quedó completo (§4.1.2).

**Observación 6 · Revisión de la 0.13 en horizontal (19/12/2026).**

- **Intercambiar:** las dos operaciones en una línea («7 × 4 = 28 · 4 × 7 = 28») cuestan de leer. Una sobre la otra se leen mejor (§4.1).
- **Imprimir para doblar:** las «Varias parejas» al azar no tienen relación con la pregunta ni entre sí, y la hoja se ve extraña. Se pide algo que muestre que todo se repite a los dos lados de la diagonal (§4.1.1).
- **Diagonal:** al llegar a 10 × 10 la L queda hueca, sin completarse, y el paso intermedio solo existía al crecer (§4.1.2).
- **Pintar:** en vertical, la goma y el Espejo juntos se ven bien; en horizontal quedaban separados. «Nueva» junto a «Deshacer» se ve fuera de lugar (§5.1).

Pendiente de observar:

- En Tapar, ¿usa las casillas vecinas como pista?
- Con «Otra al azar» (§3.3): ¿lo usa como juego, varias preguntas seguidas, o como una pregunta suelta? ¿Pide llevar la cuenta? ¿Piensa antes de revelar o revela enseguida? ¿Busca la respuesta en las vecinas o la recuerda? *(Se queda en Tapar, acordado el 16/12/2026; solo se reconsidera si la prueba real lo pide.)*
- Si usa Suma como puente entre contar casillas y sumar.
- Si Intercambiar, ya alineado con la fila, le despierta la pregunta «¿por qué da lo mismo?».

## 2. El tablero y el menú

La primera versión usa factores del 1 al 10. El tamaño queda como constante para poder probar más adelante 0–10 o 1–12. El primer factor es la fila y el segundo es la columna, que coincide con el orden que usa el niño (sección 1.1). La fila indica cuántos grupos hay y la columna indica cuántos elementos contiene cada grupo. Esta convención se mantiene en las explicaciones, los recorridos y las etiquetas de accesibilidad. *(Confirmado en la observación 4: la escuela lee «7 × 6» como «7 grupos de 6». Las sumas, en cambio, recorren la fila y se leen «7 sumado 6 veces», sección 3.2.)*

### 2.1 Pantalla principal

La aplicación abre directamente en la tabla. El niño puede empezar tocando un número. La pantalla tiene tres elementos.

*Portada (acordado, 0.16):* la tabla es la pantalla de trabajo; la portada sirve al **primer contacto**, cuando alguien recibe el enlace y decide si vale la pena. Se muestra **una sola vez**: en la primera visita a la dirección sin ruta. Una ilustración (unos niños construyen una tabla gigante: uno sentado encima, otro acostado, una niña señala un hueco y un niño duda entre las fichas 24, 28 y 32), el título, una frase y un único botón, «Entrar». Sin pasos ni tutorial. Nunca aparece con un enlace con ruta (quien comparte un ejercicio quiere que se vea el ejercicio), ni en la app instalada, ni después de entrar una vez (se recuerda como preferencia, en el dispositivo). Se puede volver a ver desde **«Acerca de»** en el menú (sección 2.2): entonces el botón dice «Volver» y todo queda como estaba. Sigue el tema del dispositivo con los colores de la app.

*Acertijo de la portada:* el niño que duda tiene la respuesta. Tocar el **28** (el siguiente hueco de la fila 4 es 4 × 7) lo saca de su mano y lo lleva a su hueco; al llegar, el niño sonríe y debajo del dibujo aparece una dedicatoria. El 24 y el 32 no hacen nada: sin error, como en Construir. No hay ninguna pista escrita: la cara del niño es la pista.

1. **Menú.** En la franja de arriba, sin quitarle espacio a la tabla: a la izquierda, el nombre de la modalidad actual (solo texto); a la derecha, el único botón, con el icono del menú. Su etiqueta accesible incluye la modalidad, por ejemplo «Menú: Suma». Los ajustes se abren desde el menú. El diálogo del menú no muestra el título «Menú» (lo conserva solo para el lector de pantalla).
2. **Tabla con guías.** Ocupa la mayor parte de la pantalla. Los encabezados se distinguen por forma y contraste. Las guías (sección 3.1) forman parte del tablero, y un marco señala la casilla seleccionada incluso sin color.
3. **Resultado.** Fuera del área que cubre el dedo (en vertical, arriba de la tabla), una franja muestra la indicación inicial. Con una sola guía colocada muestra solo esa fila o columna («Fila del 7»). Con las dos guías muestra «4 × 6 = 24».

*Horizontal (acordado, 0.13; observación 5):* la tabla a la izquierda; a la derecha, el nombre de la modalidad y el menú arriba, el panel abajo y, en el espacio libre entre ellos, **el resultado más grande y centrado**. Los paneles redondean las dos esquinas de arriba, como en vertical. El hueco a la izquierda de la tabla es el lugar del asa de la regla, no un margen.

No hay barra permanente de herramientas. El mismo tablero sirve para el niño y el adulto. **En la primera versión la tabla siempre cabe entera en la pantalla, sin zoom ni desplazamiento.** *(Acordado, 19/12/2026: el zoom choca con los gestos del navegador y con el arrastre de las guías.)*

### 2.2 El menú

*Acordado (borrador 0.4), tras probar la 0.3:* cada iteración agregaba algo visible a la pantalla principal, y la app se iba llenando de funciones sin que nadie lo decidiera. El menú fija estas reglas:

1. **Una modalidad a la vez.** Al elegirla, la pantalla muestra solo lo que esa modalidad necesita.
2. **Cada vez que se abre, la app empieza en Tabla.** No recuerda la última modalidad. *(Matiz de la 0.12, sección 2.4: la app instalada abre en Tabla; un enlace, o refrescar la página, abre la modalidad y la operación de la dirección. La modalidad sigue sin guardarse en el dispositivo.)* El idioma sí se recuerda, porque es una preferencia y no un modo de uso.
3. **Cada función nueva entra como modalidad del menú**, no como un botón más en la pantalla principal. Si no encaja como modalidad, se discute antes de hacerla.
4. **En la pantalla principal solo está el botón del menú.**
5. **Los ajustes** no son una modalidad: son la última entrada del menú, después de un separador, con un engranaje. *(Desde la 0.12.1, Compartir y Ajustes son botones redondos con icono, en una fila centrada debajo del separador, para no parecer modalidades. Desde la 0.16, entre los dos, «Acerca de», con una «i»: vuelve a abrir la portada.)* Abren su propio diálogo. Por ahora solo contienen el idioma. *(Ajuste tras probar la 0.6.)*
6. **Lista con un icono, un nombre y una pista por modalidad.** Las miniaturas de la tabla se considerarán si la lista crece.
7. Al cambiar de modalidad se conserva la operación seleccionada.
8. *(Ajuste tras probar la 0.5.)* Ninguna modalidad tiene «Cerrar» en su panel: se cambia de modalidad solo desde el menú.
9. *(Ajuste tras probar la 0.6.)* La modalidad actual se señala con un borde que las demás no tienen (y `aria-current`), sin marca de verificación.
10. **Convención para todo diálogo (menú, ajustes y los que vengan):** se cierra con un botón «×» en la cabecera, a la derecha del título (su nombre accesible es «Cerrar»), con Escape o tocando fuera.
11. *(Acordado en 0.7.)* **Convención para toda píldora** (selector de opciones con una píldora bajo la elegida, como Números | Cuadrados y los que vengan): la píldora **se desliza** entre opciones (unos 200 ms) y **se puede arrastrar con el dedo**, como un interruptor. Al soltarla se queda en la opción más cercana; mientras se arrastra, la etiqueta sobre la que quedaría se resalta. Un arrastre corto cuenta como toque. Alternativas: tocar la opción y las flechas del teclado. Opciones de igual ancho; la elegida también va en negrita, para no depender del color. Con movimiento reducido, se mueve sin transición. Se implementa una sola vez (`src/segmented.ts`).

*Acordado (borrador 0.5):* el menú se divide en las **tres secciones** de la sección 1 (Entender el resultado, Curiosidades, Taller), cada una con su título. Tabla va primero, dentro de Entender. *Acordado (0.6):* las tres secciones se muestran siempre, aunque alguna todavía no tenga modalidades disponibles. Las modalidades futuras ya planificadas aparecían desactivadas, con la etiqueta «Próximamente» (Pintar e Imprimir en el Taller), para ver desde ya la estructura completa. *Acordado en el borrador 0.8:* Imprimir deja de ser una entrada del menú y pasa al panel de Pintar (sección 5); con Pintar entregada, ya no queda ninguna entrada «Próximamente», y el aviso se retiró del código hasta que vuelva a hacer falta. Las secciones se muestran siempre desplegadas; si no caben en la pantalla, el menú se desplaza.

Descartado en el borrador 0.5: la galería de siete modalidades del borrador 0.2 (Clásica, Reglas, Comparar, Patrones, Fichas, Áreas, Dedos). Clásica y Reglas son hoy la Tabla con guías; Áreas pasa a ser Grupos (hoy la pestaña Cuadrados de Suma, sección 3.4); Dedos es redundante con las guías; Patrones se reparte en Curiosidades; Fichas espera (sección 6). *(0.15: Fichas vuelve como Construir, sección 3.5.)* También se descarta el carrusel «Ver de otra forma» con «Anterior» y «Siguiente»: cada representación es una modalidad de Entender y se elige en el menú. *(Matiz acordado en 0.7: las pestañas Números y Cuadrados de Suma no reviven el carrusel. Son dos vistas del **mismo recorrido**, comparten el paso y se eligen directamente, sin «Anterior» ni «Siguiente»; sección 3.4.)*

*Acordado (0.8, tras probarla en el teléfono):* **los paneles de todas las modalidades (hoy Suma, Tapar, Construir, Intercambiar, Gemelas, Diagonal y Pintar, y los que vengan) van pegados al borde inferior**, de lado a lado, con las esquinas redondeadas solo arriba, como una barra de herramientas. Su relleno respeta la barra de gestos del teléfono, y en pantallas anchas el contenido se centra en unos 30rem. En horizontal, el panel ocupa la parte de abajo de la columna derecha, hasta el borde.

### 2.3 Qué se conserva al cambiar de modalidad

- La operación seleccionada (las dos guías) se conserva siempre.
- Lo propio de cada modalidad (la suma construida, el «Revelar», la comparación) vuelve a empezar al elegirla de nuevo.
- En el Taller, el dibujo es independiente de la selección. *Acordado (borrador 0.8):* el dibujo se guarda en el dispositivo y al volver a Pintar se abre el último en el que trabajó (sección 5.2). Es una excepción a «la exploración no se guarda». *(0.15: la otra es la construcción Libre de Construir, sección 3.5.)*

### 2.4 Rutas y enlaces *(acordado en la 0.6, entregado en la 0.12)*

La modalidad y la operación viajan en la dirección. Así, refrescar la página no pierde lo que se estaba mirando, y se puede compartir un enlace a algo concreto, por ejemplo «Tapar 7 × 8». Se aplazó en la 0.6 por falta de un caso real; ese caso llegó al querer mostrar la app a más gente y recibir sus opiniones.

1. **Ruta con almohadilla (`#`)**, sin librería: funciona en GitHub Pages y sin conexión, porque lo que va después de `#` nunca llega al servidor. Así no hay errores 404 y el service worker no cambia.
2. **Formato:** `#<modalidad>/<fila>x<columna>`, por ejemplo `#sum/7x6`. Con una sola guía colocada: `#sum/7x` (fila 7) o `#sum/x6` (columna 6). Solo la modalidad también vale: `#cover`. La Tabla sin guías no lleva ruta (dirección limpia). Los nombres van en inglés (`table`, `sum`, `cover`, `build`, `swap`, `twins`, `diagonal`, `paint`) para que el mismo enlace sirva en los dos idiomas. El idioma no viaja en la ruta.
3. **Una ruta inválida o fuera de rango se ignora:** la app abre en Tabla, sin mensaje de error, y la dirección se limpia.
4. **Historial:** cambiar de modalidad crea una entrada, así que «atrás» vuelve a la modalidad anterior. Mover las guías solo actualiza la dirección, sin crear entradas. Mientras «Otra al azar» hace saltar las guías no se escribe nada: solo la casilla donde frena.
5. **Un enlace abre la pregunta, nunca la respuesta.** No viajan el avance de la suma (Suma empieza en cero), el «Revelar» (Tapar abre tapado) ni el «Mostrar» de las curiosidades. Refrescar tampoco los conserva. Si un enlace abriera Diagonal ya mostrada, arruinaría el descubrimiento de quien lo recibe.
6. **Curiosidades** *(0.12)*: en `#twins/3x7` y `#diagonal/4x4` la casilla es la pregunta. Gemelas solo pregunta productos que aparecen dos veces: con otra casilla, o sin ella, sortea una pregunta, como al elegirla en el menú. Diagonal acepta cualquier casilla, porque tocar una también la convierte en la pregunta; sin casilla, sortea un cuadrado.
7. **Pintar** *(0.12)*: la ruta es solo `#paint`, porque en Pintar las guías se guardan. Se abre la última tabla, como siempre. Lo pintado no viaja: está en el dispositivo. *(Más adelante, si interesa: una tabla pintada cabe en unos 100 caracteres y podría compartirse en el enlace, sin servidor.)*
8. **La app instalada sigue abriendo en Tabla,** porque su dirección de inicio no lleva ruta. La regla «la app siempre empieza en Tabla» (sección 2.2) pasa a ser «la app instalada abre en Tabla; un enlace puede abrir una modalidad y una operación». La modalidad sigue sin guardarse en `localStorage`.
9. **Arquitectura:** funciones puras con pruebas en `src/route.ts` (`parseRoute`, `formatRoute` y `openRoute`, que abre la modalidad como el menú). La conexión con `location` e `history` es una capa delgada en `src/main.ts`.

**Compartir** *(acordado, entrega 0.12.1)*: un botón del menú, después del separador. *(Ajuste tras probarla: Compartir y Ajustes son dos botones redondos, solo con icono y de 3rem para el dedo, en una fila centrada. Como entradas de texto se confundían con las modalidades. Cada uno tiene su nombre accesible, y Ajustes sigue siendo el último.)* La app instalada no muestra la barra de direcciones, así que sin ella no habría manera de compartir un enlace.

- En el teléfono abre la **hoja de compartir del sistema** (`navigator.share`). Cerrarla sin elegir no hace nada.
- Donde no existe, **copia el enlace** y muestra «Enlace copiado». Si tampoco se puede copiar, dice «No se pudo compartir el enlace», sin la marca ✓.
- Se envían solo el título de la app y el enlace. Nunca va un texto con la operación: «7 × 8 = 56» revelaría la respuesta (punto 5).
- La app no envía nada a ningún servidor: comparte la persona, con la aplicación que elija.
- Desde Pintar se comparte `#paint`, y quien lo abre ve su propia última tabla (punto 7).
- Solo funciona en conexiones seguras (HTTPS o `localhost`): no en `npm run dev -- --host` desde el teléfono.
- Los avisos breves («Disponible sin conexión», «Enlace copiado») aparecen centrados en la columna del panel y por encima del panel abierto, así nunca tapan sus botones ni la tabla. *(Ajuste 0.12.1: antes podían tapar los botones de la barra inferior.)*

## 3. Entender el resultado

> Responder «¿cuánto es y cómo se obtiene?» para una operación concreta.

Todas las modalidades de esta sección parten de la operación elegida con las guías. La tabla dice **cuánto**; las demás modalidades muestran **cómo**.

### 3.1 Tabla: consulta con regla y guía *(acordado, basado en la sección 1.1)*

El instrumento digitaliza el método real del niño: apoyar una regla sobre una fila y desplazarse por ella hasta el otro número.

| Elemento | Acción del niño | Respuesta del tablero |
|---|---|---|
| Regla horizontal (fila) | Toca el encabezado de una fila, o arrastra su asa hacia arriba o hacia abajo | Una banda translúcida cubre la fila completa y se queda fija hasta que el niño la mueva |
| Guía vertical (columna) | La arrastra horizontalmente desde **cualquier punto de la banda**, incluido el cruce con la regla, o toca un encabezado de columna | La banda avanza **casilla por casilla**, lo que facilita contar |
| Cruce | Suelta la guía | La casilla común queda enmarcada y la franja muestra «7 × 6 = 42» |
| Atajo | Toca una casilla | Se colocan las dos guías a la vez |

- Las guías son simétricas: también se puede fijar primero la columna y mover después la fila.
- Con una sola guía se destaca la serie completa, sin inventar el segundo factor. Al mover una guía se conserva la otra.
- Durante el recorrido **no se muestran valores intermedios** (7, 14, 21…), porque el niño cuenta casillas y no los usa.
- Al soltar, la casilla queda enmarcada y el resultado se lee también en la franja, lejos del dedo.
- Teclado: las flechas mueven las guías y Tab recorre las casillas (roving tabindex).
- Estado inicial *(acordado)*: las dos asas están siempre visibles, apoyadas en el margen. Mientras no se mueven no marcan ningún factor.

**Cómo se usa.** Pedí 7 × 6 y dejá que coloque la regla en la fila del 7 y cuente casillas con la guía. Más adelante: fijá la columna del 6 y bajá la regla una fila cada vez. Antes de moverla, preguntá «¿Cuánto creés que va a aparecer ahora?».

### 3.2 Suma *(entregada en 0.3, modalidad desde 0.4)*

> Multiplicar nos ayuda a sumar más rápido cuando repetimos la misma cantidad.

*Acordado (0.6, confirmado en la 0.8.2 por la observación 4):* la suma **recorre la fila**, como se recita la tabla. Al elegir Suma con 3 × 4, una tarjeta debajo de la tabla **empieza en cero**, para que el niño construya la suma. Cada toque en **«+»** («Sumar otro 3») suma una vez más el 3 y marca la siguiente casilla de la fila 3, de izquierda a derecha (fondo más intenso, número en negrita y un punto). *(Ajuste 0.6: se quitó el borde discontinuo de la última casilla, porque en la fila la última sumada es siempre la de más a la derecha.)*. Las guías no se mueven. Sin operación elegida se lee «Tocar una casilla para verla como suma».

| Paso | Suma construida | Total | Casilla |
|---|---|---:|---|
| 0 | Nada sumado | 0 | Ninguna |
| 1 | 3 | 3 | 3 × 1 |
| 2 | 3 + 3 | 6 | 3 × 2 |
| 3 | 3 + 3 + 3 | 9 | 3 × 3 |
| 4 | 3 + 3 + 3 + 3 | 12 | 3 × 4 |

**Por qué la fila.** Al recitar «la tabla del 3» (3 × 1 = 3, 3 × 2 = 6, 3 × 3 = 9, 3 × 4 = 12), el niño recorre exactamente la fila 3. Bajar por la columna 4 (4, 8, 12) le mostraba la tabla del 4, que no es la que dice. Además es el mismo camino de su gesto (sección 1.1): fija la fila con la regla y avanza hasta la columna. Cada paso se apoya en un resultado que puede ver en la tabla.

- «−» quita un 3, hasta llegar a cero. Empezar en cero cumple la función de «Paso a paso», y bajar hasta cero la de «Reiniciar».
- Mover una guía es una pregunta nueva: la suma vuelve a cero.
- Dirección: *(acordada, 0.8.2)* 7 × 6 recorre la **fila** 7 (7, 14… 42) y se lee «7 sumado 6 veces». Reemplaza a la dirección acordada en 0.3 («fila = grupos», bajando por la columna 6: 6, 12… 42). Confirmado: el niño ve la suma así, aunque su escuela lea «7 grupos de 6» (observación 4).
- La tarjeta es compacta para que la tabla no pierda protagonismo. Su título («3 sumado 4 veces») va dentro de la tarjeta, justo encima de la suma que describe, y mantiene el orden de los factores de «3 × 4». *(Ajuste 0.6: antes iba bajo la franja de resultado, lejos de la suma. La franja se ajusta ahora a lo más alto que puede mostrar —la indicación en dos líneas o un resultado—, así que es algo más baja y la tabla no se mueve al cambiar el texto.)* Los botones «−» y «+» miden 52 px.
- Para 6 × 1 se muestra un solo 6. Las expresiones largas se distribuyen en varias líneas sin reducir la letra.

*Acordado (borrador 0.5, hecho en 0.6):* **«Intercambiar» sale de la tarjeta** y pasa a Curiosidades (sección 4.1), porque muestra una propiedad, no cómo se obtiene este resultado. La tarjeta queda con el título, la suma, «−» y «+».

### 3.3 Tapar *(entregada en 0.5)*

*Acordado (0.6): Tapar va en Entender.* No muestra una propiedad: es el ciclo «anticipar y comprobar» sobre una operación concreta, y obliga a obtener el resultado antes de verlo.

Solo se tapa **el cruce de las guías**: la casilla muestra «?», la franja «7 × 8 = ?» y el lector de pantalla «7 grupos de 8: tapado». Todas las demás casillas siguen visibles como pistas (7 × 7 = 49, entonces 7 × 8 es 7 más). Debajo de la tabla aparece «Revelar». *(Ajuste 0.7.1, por la observación 3 de §1.1):* al revelar, en el lugar del botón aparece la operación con su resultado («7 × 8 = 56», del tamaño de la suma y con un fundido breve), y debajo, más pequeña, la indicación «Mover una guía para otra pregunta». Se descartó reemplazar la indicación: sin ella, el niño no sabe cómo seguir. *(También en 0.7.1):* a veces el niño deja el dedo apoyado sobre «Revelar» mientras piensa. En una pantalla táctil, eso es una pulsación larga: el navegador seleccionaba el texto y, al levantar el dedo, no revelaba. Ahora ningún botón selecciona su texto, y en «Revelar», «−» y «+» (Suma) una pulsación larga que termina sobre el botón también cuenta como toque. Mantener apretado «+» no repite la suma: un paso por cada vez que se levanta el dedo. Mover una guía plantea una pregunta nueva, otra vez tapada. No se recuerda qué casillas se revelaron. El panel no tiene «Cerrar». El reflejo (8 × 7) queda visible a propósito.

**Otra al azar** *(acordado, 0.7.2; se queda en Tapar, 16/12/2026)*. Junto a «Revelar» hay un segundo botón, «Otra al azar». Al tocarlo, las asas se deslizan de forma irregular por la tabla, cada vez más despacio, durante alrededor de un segundo y medio (seis movimientos), y se detienen en una pregunta nueva, tapada, que nunca es la anterior. Es la pregunta que el niño no eligió: obliga a recordar o deducir, con las vecinas como pista.

- *Ajuste tras probarla (0.7.2):* los saltos bruscos se veían caóticos, así que cada movimiento es un deslizamiento breve (unos 140 ms) de casilla a casilla. Mientras se deslizan, el marco, el «?» y los encabezados activos esperan; aparecen con un fundido cuando las asas se detienen.
- Cada movimiento es una posición real de las guías, así que el cruce siempre está tapado.
- *Ajuste tras probarla (0.7.2):* «Revelar» se veía pequeño junto a «Otra al azar». Ahora «Revelar» (lleno) ocupa todo el ancho libre y «Otra al azar» (con borde) solo el de su texto: el tamaño marca qué toca hacer. El orden sigue el ciclo: primero revelar, después otra pregunta. Al revelar, «Otra al azar» queda sola y centrada. «Revelar» se ve, pero no se puede usar hasta que las asas se detienen. La franja solo anuncia la pregunta final.
- **No hay partida:** sin puntaje, sin rondas, sin final. Tocarlo otra vez sortea otra pregunta. Si el niño toca una casilla o mueve una guía mientras saltan, los saltos se detienen y vale su elección. Cambiar de modalidad los cancela.
- Responde solo a un toque, sin sonido ni vibración. Con movimiento reducido, las asas van directo a la pregunta.
- *Descartado (0.7.2):* puntaje, número de rondas y escribir la respuesta. Chocan con «sin gamificación», convierten el error en algo malo y cambian el ciclo de anticipar y comprobar por uno de acertar. Se reconsidera solo si la prueba real lo pide.
- *Ubicación (acordada el 16/12/2026):* se queda en Tapar, porque comparte el ciclo de anticipar y comprobar. No hay sección propia de juegos.
- *Descartado (0.7.2):* que con la regla fija en una fila solo salte la columna. Después de la primera pregunta las dos guías siempre están puestas, así que la fila quedaría fija para siempre.

**Regla de ocultación.** Hasta revelar la casilla, el producto permanece oculto en la casilla, la franja, las etiquetas accesibles y las explicaciones. Se garantiza en un único lugar (`cellView`, sección 7).

Descartado por ahora: tapar toda la tabla y que el adulto elija qué casillas tapar. *Descartado (0.7):* sumar con el total tapado, combinando Tapar y Suma. Suma muestra cómo se construye el resultado y Tapar pide anticiparlo: mezclarlas en una misma tarjeta confunde las dos preguntas.

### 3.4 Cuadrados: la suma como rectángulo *(acordado, entrega 0.7)*

*Acordado (0.7):* el rectángulo deja de ser una modalidad aparte («Grupos») y pasa a ser **una pestaña de Suma**. Suma y rectángulo responden a la misma pregunta («¿cómo se llega a 12?») y avanzan con el mismo «+». Como modalidades separadas parecerían dos cosas distintas.

- La tarjeta de Suma tiene dos pestañas: **Números | Cuadrados**. Siempre empieza en Números; la pestaña elegida no se guarda y vuelve a Números al elegir Suma de nuevo en el menú. Cambiar de pestaña **no** reinicia la suma: es el mismo recorrido visto de otra forma. Mover una guía sí lo reinicia (es otra pregunta), y la pestaña se conserva.
- Las pestañas comparten el título («3 sumado 4 veces»), «−», «+» y el contador.
- **Columna a columna, como la Suma.** Con 3 × 4, cada «+» agrega una **columna de 3 cuadrados**: el rectángulo va de la casilla 1 × 1 hasta la casilla del paso actual en la fila 3. Así «+ 3» es, literalmente, «3 cuadrados más».
- **Sobre la propia tabla** (la opción A del borrador): no hay panel con dibujos. Dentro del rectángulo cada casilla muestra **un cuadrado lleno en lugar de su número**, porque ahí cada casilla vale «un cuadrado» y no un producto. Las casillas de la fila recorrida también son cuadrados, pero conservan su número encima: el subtotal (3, 6, 9, 12). La casilla de la esquina dice siempre cuántos cuadrados tiene el rectángulo, y el niño lo puede comprobar contando, que es su método (sección 1.1).
- En la tarjeta se lee «2 columnas de 3 cuadrados = 6».
- *Acordado (0.7):* **transición breve al cambiar de pestaña** (unos 200 ms), siempre como respuesta a un toque: la píldora del selector se desliza, los cuadrados crecen desde el centro de su casilla (con «+», solo la columna nueva), los números vuelven con un fundido y en la tarjeta solo aparece con fundido la descripción («3 + 3» o «2 columnas de 3 cuadrados»): el total no se mueve, porque es lo que comparten las dos vistas. No contradice «sin animaciones automáticas»: nada se mueve solo. Con movimiento reducido, todo cambia al instante.
- Las pestañas son una píldora: se pueden tocar o arrastrar (sección 2.2, regla 11).
- Lector de pantalla: las pestañas usan `role="tablist"` (flechas para cambiar) y el anuncio dice «2 columnas de 3 cuadrados: 6».
- El cuadrado lleno se distingue por su forma, no solo por el color, y se comprueba en los dos temas.

| Paso | Números | Cuadrados (en la tabla) |
|---|---|---|
| 1 | 3 = 3 | 1 columna de 3 cuadrados, la esquina dice 3 |
| 2 | 3 + 3 = 6 | 2 columnas de 3 cuadrados, la esquina dice 6 |
| 4 | 3 + 3 + 3 + 3 = 12 | Rectángulo de 3 × 4, la esquina dice 12 |

Más adelante: contar uno a uno tocando los cuadrados, si la prueba lo pide. Al intercambiar factores el rectángulo gira; eso pertenece a la curiosidad Intercambiar.

*Acordado (0.7):* Suma se queda con **dos pestañas**. Saltos no entra como tercera pestaña (sección 3.6).

*Descartado en 0.7:* un panel con puntos debajo de la tabla (opción B), porque compite con la tabla por el espacio y con 10 × 10 los puntos son pequeños; y las dos vistas a la vez sin pestañas, para no saturar la tabla.

### 3.5 Construir *(acordado, entregas 0.15.x)*

Inspirada en el tablero pitagórico Montessori: la tabla aparece **vacía** y el niño la reconstruye colocando fichas con los productos. Va en **Entender**, junto a Tapar, porque es lo mismo que Tapar con muchos huecos: obtener cada resultado antes de verlo. No es Taller (el niño no la transforma a su gusto) ni una curiosidad. Sin puntos, cronómetro ni partida: se deja cuando se quiere y se retoma después.

**Pantalla.** Las casillas son huecos (los encabezados se ven siempre). Debajo de la tabla, el panel tiene una **bandeja** de fichas y los botones «Comprobar» y «Desarmar». Una píldora (sección 2.2, regla 11) elige **Libre | Tabla del…**.

- **Bandeja.** Una **pila por valor distinto**: 42 pilas en orden ascendente (1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12…), en 7 columnas en vertical y 8 en horizontal *(ajuste 0.15.2: con 9, las fichas medían unos 37 px, porque la columna derecha mide como mucho 24rem; con 8, unos 42 px)*. Fichas de 44 px. Cada pila tiene tantas fichas como casillas con ese producto: ninguna pasa de 4 (el 24 tiene 4; el 49, 1). Una sola organización, sin agrupar por decenas; se revisa con el niño.
- **Cuántas quedan.** Lo dice la **altura de la pila** (capas visibles), sin contador numérico por ahora. El lector de pantalla dice «24, quedan 3». Una pila agotada deja su **silueta discontinua** en el mismo lugar: nada se mueve, así el niño encuentra cada número siempre en el mismo sitio.
- **Si no cabe** *(confirmado al empezar la 0.15)*: en un teléfono típico en vertical, cabecera, tabla, seis filas de bandeja y botones suman unos 790 px. En pantallas pequeñas las fichas bajan a 40 px y, si aun así no cabe, **solo la bandeja se desplaza por dentro**. La tabla nunca se desplaza (sección 2.1). Revisado en el teléfono en la 0.15.2 (y el gesto para desplazarla, en la 0.15.3).

**Colocar.**

- **Validación por valor:** una ficha de 24 vale en **cualquier** hueco cuyo producto sea 24 (3 × 8, 4 × 6, 6 × 4 u 8 × 3). Reconocer posiciones equivalentes es parte del descubrimiento.
- **Dos formas, sin interruptor:** arrastrar una ficha hasta un hueco, o tocar una pila y después un hueco. Teclado: las flechas recorren la bandeja y la tabla, y Enter toma o coloca. **Tocar una ficha puesta la devuelve a su pila.** *(0.15.7:)* vuela directo a su pila en unos 0,3 s, sin caer ni rebotar: la caída es la marca de «Comprobar» y de «Desarmar», y quitar una ficha a propósito no dice nada sobre si estaba bien. Mientras vuela, su pila muestra una ficha menos. Con movimiento reducido, ya está en su pila.
- **Imán al arrastrar:** la ficha flota **por encima del dedo** (el dedo no la tapa) y la atrae el **hueco libre más cercano**, **nunca solo el correcto**: el imán ayuda a apuntar, no a responder. El hueco destino se marca con las guías (fila y columna) y la franja dice «4 × 6», sin el producto. Cerca del hueco, la ficha se asienta en él, al tamaño de la casilla. Soltada lejos de la tabla (a más de media casilla del borde), vuelve a su pila. Mientras se arrastra, su pila muestra una ficha menos.
  - *Ajuste 0.15.3, bandeja que se desplaza:* en un teléfono chico, sacar una ficha hacia la tabla y desplazar la bandeja son el mismo gesto. Funciona como las listas del teléfono: un deslizamiento rápido en vertical desplaza la bandeja; **apoyar el dedo un instante** (menos de 0,2 s) levanta la ficha, y entonces se arrastra; un movimiento hacia un lado la saca enseguida. Apoyar el dedo y levantarlo sin moverlo cuenta como un toque (elige la pila), como en «Revelar». Si la bandeja cabe entera, la ficha sale apenas se mueve el dedo. *Descartado:* que la bandeja se desplace con la ficha y la suelte al salir el dedo; en la prueba, cada arrastre dejaba la bandeja desplazada hasta el final y ocultaba las primeras filas.
- **Al colocar:** dos trazos de color salen de la esquina superior izquierda de la casilla, uno por el borde de arriba y otro por el de la izquierda, y se juntan en la esquina opuesta. El trazo recorre **solo los bordes de esa casilla** *(confirmado al empezar la 0.15)*. Después la ficha se asienta y la casilla queda como en la tabla original. Es igual para un acierto y para un error: colocar no dice nada sobre si está bien. *(0.15.4:)* los trazos tienen los dos colores de la app, como las dos guías: arriba y a la derecha en el primero, a la izquierda y abajo en el segundo. Duran unos 0,3 s; después la cifra se asienta con un leve salto y los trazos se desvanecen. Igual al tocar, al arrastrar y con el teclado. Con movimiento reducido, la ficha aparece sin animación.
- **Sin aviso inmediato** de acierto o error. Comprobar es una decisión del niño, como «Revelar» en Tapar.
- Las guías no se mueven tocando: en Construir, tocar coloca o quita fichas (como en Pintar, las guías solo aparecen para marcar el hueco destino).

**Comprobar.** Al tocar «Comprobar», **todas** las fichas puestas se levantan y tiemblan un instante (menos de 0,5 s). Las equivocadas **caen con física real** y vuelven a su pila; las demás se asientan. El hueco que queda vacío es la marca del error: **sin rojo ni ✕**, y sin decir cuántas estaban mal. Que tiemblen todas evita señalar las equivocadas antes de tiempo. *(0.15.5:)* las que caen rebotan en el borde de abajo de la pantalla y, en menos de un segundo y medio, vuelan a su pila; mientras están en el aire, su pila muestra una ficha menos. Todo dura unos 2 s. El estado cambia al principio, así la tabla, la franja y el lector de pantalla ya están al día; lo que cae son copias dibujadas por encima. Cambiar de modalidad a mitad de camino aplica el cambio y quita las copias. Mientras se ve, otro toque en «Comprobar» o «Desarmar» espera a que termine.

**Desarmar.** No es «Deshacer»: vacía la tabla. Todas las fichas caen con física y vuelven a sus pilas. Pide **confirmación en el mismo lugar**, como «Eliminar» en Mis tablas (sección 5.2), sin un diálogo encima. *(0.15.9:)* el lugar de «Desarmar» se divide en un botón rojo «Desarmar», que confirma, y un **×** redondo, que cancela. «Comprobar» se queda donde está, atenuado y desactivado. El botón rojo lleva el nombre de la acción y no «Confirmar»: dice qué va a pasar sin recordar el paso anterior. Como el × ya no queda bajo el dedo, el botón rojo ignora los toques durante 400 ms después de aparecer, así un doble toque rápido no desarma nada. Cualquier otro toque o Escape cancela. En pantallas de 320 px, su texto se achica un poco para caber; el botón no cambia de tamaño.

**Movimiento reducido:** sin temblor ni física; las fichas que salen se desvanecen en su casilla, sin moverse, y ya están en su pila.

**Sin sonido** en la primera versión *(confirmado al empezar la 0.15)*, tampoco al caer. Nada depende del sonido.

**Modos de la píldora.**

- **Libre:** toda la tabla vacía y las 100 fichas en la bandeja. Se guarda **una sola construcción** en el dispositivo, sola, sin versiones ni galería: al volver a Construir sigue como quedó.
- **Tabla del n** *(entrega 0.15.6)*: se elige n (de 1 a 10). Solo la fila n tiene huecos, y en la bandeja solo están sus fichas. El resto de la tabla queda **vacío y sin huecos**, para que la columna n no dé las respuestas. **No se guarda** y no toca la construcción Libre: siempre empieza de cero *(confirmado al empezar la 0.15)*.
  - *Acordado en la 0.15.6:* al elegir «Tabla del…», la tabla queda en blanco, sin ninguna fila, y en el lugar de la bandeja aparecen los números **del 1 al 10** en dos filas; la franja dice «Elegir una tabla». Al tocar uno, vuelve la bandeja con **solo las 10 pilas** de esa fila (una ficha cada una, en orden ascendente), y la píldora dice «Tabla del 7». Tocar de nuevo esa opción de la píldora vuelve a los números, y la tabla elegida empieza de cero, aunque sea la misma. Las casillas fuera de juego tienen un fondo apenas más oscuro que los huecos, y el encabezado de la fila n se resalta como el de una guía. Al elegir la modalidad en el menú, siempre empieza en Libre; salir de Construir descarta la tabla del n. Con teclado: las flechas recorren los números, Enter elige y lleva el foco a la bandeja; al elegir una ficha, el foco va al primer hueco libre.
  - *Acordado en la 0.15.7:* cuando «Comprobar» encuentra la fila **completa y sin errores**, los dos trazos de colocar recorren el borde de **toda la fila** (unos 0,8 s, los dos al mismo paso, y se juntan en la esquina opuesta); después las casillas se asientan de izquierda a derecha. El lector de pantalla dice «La tabla del 7 está completa y bien». *Descartado:* repasar la fila al poner la última ficha, porque sería un aviso inmediato (o, si se repasa siempre, una confirmación falsa cuando hay errores). Con movimiento reducido, sin trazo.

**Regla de ocultación.** En Construir, `cellView` muestra un hueco o **el valor de la ficha puesta**, nunca el producto real: ni la casilla, ni la franja, ni ARIA revelan qué va en un hueco. Una ficha equivocada se lee con su propio valor.

**Ruta:** solo `#build`, como Pintar: la construcción está en el dispositivo y un enlace no la lleva (sección 2.4).

**Física.** Se usa **Matter.js**, incluida en la app (sin CDN), cargada solo al entrar en Construir y guardada por el service worker, así funciona sin conexión. Es la primera librería que se carga en la app publicada; se justifica porque una caída creíble escrita a mano costaría mucho más.

*Descartado:* sacudir el teléfono para tirar fichas (depende de un gesto y de sensores, y se activa sin querer); el contador numérico en cada pila y la bandeja por decenas, por ahora.

*Por observar en la prueba:* ¿lee cuántas quedan por la altura de la pila? (si no, contador); ¿busca mucho en la bandeja? (si sí, probar decenas); ¿pide un sonido de caída?

### 3.6 Más adelante en Entender

*Descartado (0.7):* **Saltos** (cuatro saltos de seis sobre una recta que empieza en cero). La pestaña Cuadrados ya explica la suma de forma muy intuitiva y sobre la propia tabla. La recta no cabe en la tabla: en un panel aparte competiría con ella por el espacio, como la opción B que se descartó. Se reconsidera solo si la escuela usa la recta numérica para multiplicar.

- **División.** Partir de 24 y preguntar cuántos grupos de seis se forman. Es la pregunta inversa; entra cuando la multiplicación esté afianzada.

## 4. Curiosidades

> Propiedades y regularidades de la tabla. No responden «¿cómo se obtiene?», pero invitan a preguntar «¿por qué pasa esto?».

Se agregan de una en una y solo si despiertan preguntas en la prueba real. Cada una marca casillas con una forma o trama además del color (nada depende solo del color). Sin leyenda que se quite con un toque ni interruptor «solo marcas»: la modalidad se cambia desde el menú.

### Modelo de curiosidad *(acordado, 0.8.3)*

Una curiosidad **no es una pantalla que muestra un patrón ya marcado**: sin referencia, el niño no sabe qué mirar. Es un descubrimiento guiado que sigue el ciclo central (elegir → anticipar → comprobar → explicar), aplicado a un patrón en lugar de a un resultado. Tapar ya funciona así y es el modelo probado.

1. **Pregunta.** Al entrar, la tabla está como siempre y el panel plantea **una sola pregunta**, corta, con una casilla marcada como punto de partida. Ejemplo (espejo): «3 × 8 = 24. ¿Hay otro 24 en la tabla?».
2. **Buscar.** El niño toca casillas y cada toque queda marcado. La app no dice «mal»: los números están a la vista y él ve si acertó.
3. **Comprobar.** Cuando quiere, toca «Mostrar» y aparece el patrón (la gemela 8 × 3 y la diagonal). Si lo encontró antes, lo confirma; si no, lo ve.
4. **Otra pregunta.** La que generaliza: «¿Pasa con otros números?». Al tocar cualquier casilla aparece su gemela. Él decide cuántas veces probar: sin rondas ni puntos.
5. **Pintarlo.** «Pintarlo yo» abre una tabla nueva en el Taller para reproducir el patrón sin marcas (sección 6, «De la curiosidad al pincel»).

Reglas:

- Una pregunta a la vez, sin párrafos que leer antes de empezar. Las preguntas siguen el registro de la interfaz (sin «tú»): «¿Hay otro 24?», «¿Qué pasa en la fila del 9?».
- El patrón nunca se revela solo: lo revela el niño. Nunca hay error, puntaje ni respuesta obligatoria para seguir.
- Si el adulto acompaña, puede hacer las preguntas en voz alta (sección 6.1). Si el niño está solo, la app pregunta por él.

*Propuesta (0.8.3):* revisar **Intercambiar** según este modelo después de la prueba en familia. Hoy muestra las dos sumas apenas se elige, así que responde la pregunta del menú antes de que el niño la piense. Con el modelo sería: «3 × 8 = 24. ¿Y 8 × 3?», con la segunda suma tapada hasta revelarla, como en Tapar.

### 4.1 Intercambiar *(entregada en 0.6, primera curiosidad; alineada con la fila en 0.8.2)*

Muestra que 4 × 6 y 6 × 4 dan lo mismo (conmutatividad). Recoge lo acordado en la 0.3, tras probar la suma. La pista del menú no anticipa la respuesta: «¿Qué pasa si se cambia el orden?».

- Con la operación 4 × 6 se ven **las dos sumas completas**, una sobre la otra, cada una con su título, igual que en Suma: «4 sumado 6 veces: `4 + 4 + 4 + 4 + 4 + 4 = 24`» y «6 sumado 4 veces: `6 + 6 + 6 + 6 = 24`». Salen completas, sin paso a paso: aquí la pregunta no es cómo se construye, sino por qué da lo mismo.
- *Acordado (0.8.2):* en la tabla, **los dos recorridos llegan al mismo cruce**. La fila del 4 hasta el 24 (marca ●) es el mismo camino que la Suma. La columna del 6 hasta el 24 (marca ◆) es la otra suma. El cruce lleva las dos marcas. La misma marca encabeza cada suma en el panel, así que la relación no depende del color. Con 6 × 4 se recorren la fila del 6 y la columna del 4, y las sumas se intercambian.
- *Reemplaza a lo acordado en 0.6:* dos columnas, una hasta el cruce y otra hasta el reflejo 6 × 4 (con marco discontinuo), con títulos «4 grupos de 6». Seguía la convención anterior de la Suma y, con la Suma por la fila, ya no coincidía: el adulto no lo entendía (observación 4). Ahora no se marca el reflejo.
- *Por qué:* intercambiar no plantea una pregunta nueva, sino «¿por qué da lo mismo?». Para responderla hay que comparar las dos sumas a la vez.
- Con factores iguales (5 × 5) se ve una sola suma, la de la fila, y la nota «Al cambiar el orden, es la misma suma».
- Sin operación elegida se lee «Tocar una casilla para ver el intercambio». El panel no tiene botones: mover una guía actualiza las dos sumas.
- *Acordado (0.6):* no hay control para alternar cuál se destaca; las dos se ven a la vez. Se revisa si la prueba real muestra confusión.
- *Acordado (0.13):* el resultado dice la propiedad con las dos operaciones: «4 × 7 = 28 · 7 × 4 = 28». Las dos sumas siguen en el panel, porque explican por qué. Se descartó cambiar las sumas por las operaciones inversas (se pierde el porqué) y usar una píldora (se vería una sola suma y la gracia es compararlas).
- *Ajuste 0.14 (observación 6):* las dos operaciones van **una sobre la otra**, con los «=» y los resultados alineados en columna, así la igualdad se ve sin leer. Cada una lleva delante la marca de su recorrido (● la fila, ◆ la columna), como las sumas del panel. En vertical también, a un tamaño en que las dos líneas caben en la franja sin mover la tabla. El lector de pantalla las lee como una sola frase.

### 4.1.1 Gemelas *(entrega 0.10, primera curiosidad con el modelo)*

«La tabla es un espejo» (sección 4.5), descubierto con el modelo de curiosidad. Pista del menú: «¿Dónde se repite un número?».

- **Pregunta.** Las guías se guardan, como en Pintar: tocar sirve para buscar. La casilla de la pregunta lleva el marco del cruce, y el panel dice «3 × 7 = 21. ¿Hay otro 21 en la tabla?» y, debajo, «Tocar casillas para buscarlo». Solo se preguntan productos que aparecen **exactamente dos veces** (la casilla y su gemela), así la pregunta tiene una sola respuesta. *(No sirve 3 × 8: el 24 aparece cuatro veces.)* Si al entrar la operación elegida es una de esas, es la pregunta; si no, se elige una al azar.
- **Buscar.** Cada casilla tocada queda con un anillo punteado. No se dice «mal»; los números están a la vista.
- **Comprobar.** «Mostrar» marca la gemela (marco discontinuo) y dibuja **la diagonal**: una línea discontinua de esquina a esquina (*ajuste 0.13:* antes continua; ahora se lee como la línea de doblez de la hoja impresa; en el segundo color de la app, no en azul, que ya marca la selección y no se vería sobre los cuadrados de Diagonal) sobre 1, 4, 9… 100. En el lugar del botón aparece «3 × 7 = 21 · 7 × 3 = 21» y debajo «Al otro lado de la diagonal, a la misma distancia». *Ajuste 0.14.2 (observación 8):* la línea **nunca cruza un número**: en cada casilla de la diagonal se corta en el centro, donde está el número, y conserva un trazo en cada esquina, así se sigue leyendo como una línea de casilla en casilla. Vale para Gemelas y Diagonal; sobre los cuadrados de Diagonal, que no muestran número, la línea va entera.
- **Otra pregunta.** Aparece «¿Pasa con otros números? Tocar una casilla». Cada toque muestra al instante la gemela de esa casilla, también la de las que se repiten más veces (4 × 6 → 6 × 4). En la diagonal: «Está en la diagonal: es su propia gemela».
- **«Otra pregunta»** vuelve a empezar con otro producto, nunca el mismo. No hay puntos, rondas ni «Cerrar».
- Teclado: las flechas mueven el foco por las casillas y Enter o Espacio equivalen a tocar. Lo marcado también se lee: «…, gemela» y «…, ya buscada».
- Al salir, la casilla de la pregunta queda como operación para las demás modalidades.
- **Imprimir para doblar** *(acordado, 0.10.1)*: después de «Mostrar», a continuación de «Otra pregunta», un botón redondo con el icono de imprimir (nombre accesible «Imprimir para doblar»). Abre un diálogo con la vista previa e «Imprimir». La hoja carta, siempre en claro, lleva:
  - una tabla grande, sin colores, con las casillas cuadradas y los productos;
  - la casilla de la pregunta **y su gemela** con un círculo grueso y oscuro (*ajuste 0.13:* antes solo la pregunta; en pantalla, después de «Mostrar», se marcan las dos, y en el papel también);
  - *«Toda la fila» (0.14, reemplaza a «Varias parejas» de la 0.13; observación 6):* una píldora «Una pareja | Toda la fila». Con la pregunta 8 × 3, además del círculo de la pareja, se marcan con un cuadrado **toda la fila del 8 y toda la columna del 8**: al doblar, la fila entera cae sobre la columna entera, cada número sobre su gemelo. Muestra todas las repeticiones de una tabla y conecta con Intercambiar (la fila es «8 sumado n veces» y la columna «n sumado 8 veces»). Es determinista: la misma pregunta imprime siempre la misma hoja. Las figuras se distinguen por la forma y no por el color, y cada una es su propio reflejo sobre la diagonal. *Descartado:* tres parejas al azar (sin relación entre sí ni con la pregunta) y marcar las 45 parejas (no hay tantas figuras simétricas distinguibles, y los números solos no se leen a contraluz, porque al doblar quedan reflejados);
  - la línea de doblez discontinua sobre la diagonal. Los márgenes de arriba y de la izquierda son iguales, así que la línea sale de la esquina del papel, pasa por la esquina de la tabla (también los encabezados son simétricos) y llega al borde derecho. Se dobla la hoja entera: **no hay que recortar**;
  - una instrucción: «Doblar por la línea punteada y mirar contra una ventana. ¿Cae un 21 marcado sobre el otro?» (con toda la fila: «¿Cae la fila del 8 sobre la columna del 8?»).

  A contraluz, el círculo se ve a través del papel y cae sobre la gemela. Pinchar con un lápiz o calcar con crayón también sirven; los explica el adulto. Se descartó una hoja más chica: las casillas serían más pequeñas y habría que recortar igual.
- *Más adelante:* «Pintarlo yo» y el espejo diagonal en Pintar (sección 4.5).
- *Nombre:* «Gemelas», y no «Espejo», porque Pintar ya tiene un interruptor «Espejo» (izquierda-derecha). Se revisa si el niño lo llama de otra forma.

### 4.1.2 Diagonal *(entrega 0.11)*

Por qué los números de la diagonal (1, 4, 9 … 100) se llaman **cuadrados**. Reúne «Diagonal y cuadrados perfectos» y «Saltos entre cuadrados» (sección 4.5). Pista del menú: «¿Qué forma tienen los números de la diagonal?». Se usa igual que Gemelas: las guías se guardan y tocar elige la casilla.

- **Pregunta.** La casilla lleva el marco del cruce: «4 × 4 = 16. Llenando desde 1 × 1 hasta aquí, ¿qué figura se forma?», y debajo «Tocar otra casilla para cambiar la pregunta». Si al entrar la operación está en la diagonal (desde 2 × 2), es la pregunta; si no, se elige una al azar entre 2 × 2 y 9 × 9.
- **Pensar.** No hay que contestar nada.
- **Mostrar.** Desde 1 × 1 hasta la casilla, cada casilla se llena con un cuadrado (los de la pestaña Cuadrados de Suma), columna a columna; con movimiento reducido, de golpe. Solo la casilla de la pregunta conserva su número. También se revela **la diagonal**, la misma línea que en Gemelas, por encima de los cuadrados: el cuadrado siempre tiene su esquina sobre ella, y el rectángulo no. Panel: «4 × 4 = 16» y «16 cuadrados forman un cuadrado de 4 por 4: por eso el 16 es un número cuadrado».
- **Crecer y achicar.** *(Ajuste 0.13: antes solo «Crecer».)* Un control **− 4 × 4 +**, como el de Suma. «+» pasa el cuadrado a 5 × 5: las casillas nuevas forman una **L** de cuadrados huecos (forma, no solo color): «16 + 9 = 25: la L tiene 9 casillas». Al repetirlo aparecen los saltos impares 3, 5, 7, 9… «−» lo achica sin marcar nada. Va de 1 × 1 a 10 × 10, y cada botón se apaga en su extremo.
  - *Ajuste 0.14.1 (observación 7): un toque por paso, la L como animación.* Al crecer, la L nueva aparece hueca un momento y se rellena sola: «16 + 9 = 25: la L tiene 9 casillas». Al achicar, la L que sale se vacía y se desvanece: «25 − 9 = 16: la L tiene 9 casillas». El 10 × 10 queda completo. *(0.14.2: un poco más rápido, 650 ms en lugar de 900.)* *Ajuste 0.14.4 (observación 10):* la L usa la misma transición que la pestaña Cuadrados de Suma: al crecer, sus cuadrados crecen todos a la vez desde el centro de cada casilla; al achicar, se van y los números vuelven con un leve salto. Sin recuadro de otro color. Con movimiento reducido se ve directamente el final; el texto dice cuántas casillas tiene la L. *Descartado:* los dos toques por paso de la 0.14 (obligaban a pulsar dos veces para avanzar o retroceder, y no se sentía bien). Las preguntas al azar siguen entre 2 × 2 y 9 × 9 (el 1 × 1 es trivial y el 10 × 10 no crece), pero con el control se llega a los dos. Fuera de la diagonal no aparece: un rectángulo no crece como cuadrado.
- **¿Y fuera de la diagonal?** Cada toque dibuja al instante la figura de esa casilla: fuera de la diagonal, un rectángulo («21 cuadrados forman un rectángulo de 3 por 7»).
- **«Otra pregunta»** vuelve a empezar en otro cuadrado. Sin puntos ni rondas.
- *Nombre:* «Diagonal», porque «Cuadrados» ya es una pestaña de Suma.

### 4.2 Mismo resultado

Marca todas las casillas con el producto elegido: «El 24 aparece 4 veces: 3 × 8 y 8 × 3 · 4 × 6 y 6 × 4». *Acordado (borrador 0.5):* **Espejo se descarta**, porque el reflejo siempre tiene el mismo producto y Mismo resultado ya lo incluye.

*Revisión (0.11):* así planteada aporta poco: buscar cuatro casillas no despierta un «¿por qué?». Se replantearía como **«Rectángulos de 24»**: ¿cuántos rectángulos distintos se arman con 24 cuadrados (3 por 8, 4 por 6…)?, con la pestaña Cuadrados. Aplazada.

### 4.3 Múltiplos

Marca los productos divisibles por un número del 2 al 10. Pregunta: «¿Por qué aparece el 12 en una fila y una columna que no son del 6?». *(Acordado, 19/12/2026: «Pares e impares» no es un patrón propio; es Múltiplos de 2, y los impares son las casillas sin marcar.)* Con Múltiplos de 2 se marcan 75 de las 100 casillas: el diseño de la marca es delicado.

### 4.4 Comparar filas y columnas

Se conservan algunas series y se atenúan las demás para ver relaciones entre tablas. *(Propuesta: empezar solo con Atenuar; Contraer cambia la geometría y complica las guías.)*

*Planteada en la 0.11 y aplazada:* **Dobles**, con el modelo de curiosidad y en Entender (ayuda a obtener un resultado). «7 × 2 = 14. ¿Cuánto es 7 × 4?», con 7 × 4 tapada; «Mostrar» parte la fila del 7 en dos mitades iguales (14 + 14 = 28); «Seguir doblando» llega a 7 × 8. Las preguntas parten de las columnas 2, 3 y 5.

**Caso de prueba.** Conservar las columnas 2, 4 y 8. En la fila 7 se lee 14, 28 y 56: cada columna es el doble de la anterior. Preguntar: «Si ya sabes que siete grupos de cuatro dan 28, ¿cómo puedes averiguar cuánto dan siete grupos de ocho?».

### 4.5 Curiosidades candidatas: patrones de la tabla *(propuesta, 0.8.3)*

Son patrones que se pueden descubrir en la tabla. **Ninguno es todavía una modalidad.** Primero se prueban **pintando en el Taller**, con la guía del adulto (actividades de la sección 6.1). Solo los que despierten preguntas, y necesiten algo que el pincel no hace, pasan a ser una curiosidad del menú (ver «De la curiosidad al pincel», sección 6).

| Patrón | Qué se descubre | ¿Con el pincel? |
|---|---|---|
| **La tabla es un espejo** | Ver la explicación debajo de esta tabla | Sí: pintar una casilla y buscar a su gemela del otro lado de la diagonal |
| **La tabla del 9** | 9, 18, 27, 36, 45…: las decenas suben de una en una, las unidades bajan de una en una y las dos cifras siempre suman 9 | En parte: se pinta la fila del 9 con un toque, pero el patrón está en las cifras y hay que leerlas |
| **Las tablas del 5 y del 10** | La del 5 termina en 5, 0, 5, 0…; la del 10, siempre en 0. Al pintar todos los resultados que terminan en 0 o en 5 se ve una cuadrícula: las filas y columnas del 5 y del 10 | Sí |
| **Ciclos de la última cifra** | La del 4 termina en 4, 8, 2, 6, 0 y vuelve a empezar; la del 6 hace el mismo ciclo al revés (6, 2, 8, 4, 0) | En parte: un color por cada última cifra; es largo, quizá solo en una fila |
| **Pares e impares** | Un producto es impar solo si sus dos factores lo son. Al pintar los impares quedan 25 casillas sueltas, como un tablero salteado (filas y columnas impares) | Sí, y se ve muy bien. *(Reemplaza a «Pares e impares» como Múltiplos de 2, sección 4.3: aquí lo interesante son los impares.)* |
| **Vecinos del cuadrado** | 5 × 5 = 25 y su vecina en diagonal, 4 × 6 = 24; 6 × 6 = 36 y 5 × 7 = 35. Siempre uno menos | Sí: pintar la diagonal de un color y las casillas pegadas a ella en diagonal, de otro |
| **Saltos entre cuadrados** | 1, 4, 9, 16, 25…: de uno a otro se suma 3, 5, 7, 9 (los impares, en orden) | No: es leer la diagonal y restar |
| **Números que no están** | El 11, el 13 o el 17 no aparecen nunca; el 7 solo en el borde (1 × 7 y 7 × 1). Otros, como el 24, aparecen cuatro veces | No: es buscar. Pintar todos los 24 sí sirve (es Mismo resultado, sección 4.2) |
| **Diagonal y cuadrados perfectos** | Separar «factores iguales» de «producto cuadrado perfecto»: el 16 de 2 × 8 es cuadrado perfecto y está fuera de la diagonal | Sí: pintar todos los 16 y los 36 |
| **Mismo resultado** y **Múltiplos** (secciones 4.2 y 4.3) | Ya previstas como curiosidades | Sí: pintar todos los 24, o todos los múltiplos de 3. Son largas a mano: buenas candidatas a modalidad |

**La tabla es un espejo.** La diagonal va de la esquina de arriba a la izquierda a la de abajo a la derecha: 1, 4, 9, 16… 100 (los factores iguales). Cada casilla tiene una **gemela** al otro lado, a la misma distancia de la diagonal: 3 × 8 (fila 3, columna 8) y 8 × 3 (fila 8, columna 3), las dos con 24. Si se imprime la tabla y se dobla la hoja por la diagonal, cada número cae sobre su igual. Es la conmutatividad de Intercambiar vista de un solo golpe, para toda la tabla a la vez.

- *Con el pincel hoy:* pintar 3 × 8 y pedir que busque «otro 24 del otro lado de la diagonal». Repetir con otro color. Al final, la tabla pintada es simétrica respecto a la diagonal.
- *Con papel:* imprimir la tabla (sección 5.3), doblarla por la diagonal y mirar a contraluz.
- *Más adelante, si interesa:* un espejo **diagonal** en Pintar, además del espejo izquierda-derecha (sección 5.1). Al pintar una casilla se pinta su gemela, y el niño ve que los números de las dos coinciden.
- *Nota:* en el borrador 0.5 se descartó una curiosidad «Espejo», porque Mismo resultado ya incluye el reflejo (sección 4.2). Este espejo es distinto: no busca un resultado, sino que muestra la forma de toda la tabla. Se reconsidera por eso.

**Última cifra, frecuencia y magnitud**, como curiosidades generales: solo si ayudan a plantear preguntas comprensibles para niños.

## 5. Taller: pintar e imprimir

> El niño hace suya la tabla: la decora a su gusto y se la lleva en papel, como un recurso que puede usar (por ejemplo, plastificada).

Es la sección creativa. Aquí el color **sí es decorativo**: lo elige el niño. La tabla base, fuera del Taller, sigue siendo neutra *(acordado, 19/12/2026)*.

*Acordado (borrador 0.8):* el Taller tiene **una sola modalidad, Pintar**. «Imprimir» no es una modalidad sino una acción, y va como botón en el panel de Pintar, junto a «Mis tablas». Así no hay que pasar por el menú para imprimir lo que se acaba de pintar.

### 5.1 Pintar *(acordado, entrega 0.8)*

**Pantalla.** En vertical, la tabla arriba y el panel debajo; en horizontal, la tabla a la izquierda y el panel a la derecha (el mismo panel que en vertical, desde la 0.14). Las guías no aparecen, porque en Pintar tocar significa pintar. *Ajuste tras probarla (0.8):* la franja de arriba queda **vacía** en Pintar. Al principio decía «Pintando de verde» o «Borrando», pero era redundante: la muestra elegida ya lleva anillo y ✓ (y el lector de pantalla anuncia cuál está presionada), y el niño entiende qué hará al ver los colores.

```
┌─────────────────────────────────────┐
│ Pintar                          ☰   │
│                                     │  ← franja vacía
│  🪣 │ 1  2  3  4  5  6  7  8  9  10 │  ← la esquina pinta todo
│  1  │ 1  2  3  …                    │
│  …  │      (la tabla)               │
│          ●  ●  ●  ●  ⌫              │  ← la goma cierra la primera fila
│          ● [✓] ●  ●  ⇋              │  ← 8 colores en 2 filas de 4; ⇋ espejo
│        ↶        ▦        🖨         │  (solo iconos desde la revisión de la 0.8.1)
└─────────────────────────────────────┘
```

**Paleta.** Ocho colores fijos que un niño nombra sin dudar: **rojo, naranja, amarillo, verde, azul, morado, rosa y café**, más una **goma** al final. Sin selector libre de color por ahora. Sin blanco (es lo mismo que «sin color», la goma) ni negro o gris oscuro (el número no se leería).

- Tonos **claros**, para que los números se lean encima en pantalla y en papel. En tema oscuro se usa una versión más profunda del mismo color; en papel, siempre la clara.
- La muestra elegida lleva un **borde grueso y una ✓**. *(En el menú la modalidad actual no lleva ✓; en una paleta sí es lo convencional y no depende del color.)* Cada muestra se nombra para el lector de pantalla («Verde», «Goma»).
- *Ajuste tras probarla (0.8):* los colores van en **dos filas de cuatro**, y la goma, redonda como ellos y con la misma separación, cierra la primera fila. *(Se probó la goma alta como las dos filas, y separada de los colores: las dos se veían artificiales.)* En una sola fila, las nueve muestras se encogían y en algunos teléfonos (Firefox en iPhone, Android) aparecía un desplazamiento horizontal. Con tamaño fijo, cada muestra mide 44 px, un blanco cómodo para el dedo. En horizontal, cuadrícula de 3 × 3.
- *Ajuste tras probarla (0.8):* el morado era un lavanda claro que en el teléfono se confundía con el azul. Ahora es un morado de verdad.

**Qué se puede hacer sobre la tabla:**

| Acción | Cómo |
|---|---|
| Pintar una casilla | Tocarla |
| Pintar varias | Arrastrar en cualquier dirección (sirve para dibujar un sprite) |
| Pintar una fila o una columna | Tocar su encabezado |
| Pintar toda la tabla (el fondo) | Tocar la esquina, con el icono del bote de pintura |
| Borrar | Elegir la goma y usar cualquiera de las acciones anteriores |
| Revertir un error | «Deshacer» |
| Dibujar simétrico | Activar «Espejo»: lo pintado se refleja al otro lado |

- Pintar sobre una casilla pintada reemplaza su color.
- **«Deshacer»** revierte la última acción completa: un toque, un arrastre entero, una fila o la tabla entera. Varios toques deshacen varios pasos. Se ve apagado cuando no hay nada que deshacer. El historial no se guarda. Con teclado, también Ctrl+Z.
- **Los encabezados no se pintan:** siempre quedan neutros. Son la referencia para leer la tabla y le dan unidad a cualquier diseño.
- **Sin «Borrar todo»:** destruiría el dibujo de un toque. Para empezar de nuevo está «Nueva tabla», y el dibujo anterior queda en «Mis tablas».
- **«Nueva»** *(acordado, 0.13; observación 5)*: un botón redondo con un + en el panel, con las acciones sobre la tabla (*ajuste 0.14:* antes junto a «Deshacer»). Empieza una tabla en blanco; el dibujo anterior queda en «Mis tablas», el primero de la lista. Si se toca por error, **«Deshacer» vuelve al dibujo anterior**, con su propio historial. Se ve apagado si la tabla ya está en blanco.
- **Panel agrupado por función** *(ajuste 0.14, observación 6; reemplaza el panel horizontal de la 0.13)*: el mismo en vertical y en horizontal, así el niño encuentra cada cosa en el mismo lugar al girar el teléfono. Arriba, **cómo se pinta**: los colores en dos filas de cuatro, la goma al final de la primera y el Espejo debajo de ella. Debajo, en las mismas columnas que la paleta: **«Deshacer» solo** bajo la primera, una columna vacía y **la tabla como documento** (Nueva, Mis tablas e Imprimir) bajo las tres últimas. En horizontal la columna derecha tiene el ancho para las cinco columnas.
- **El espacio libre en horizontal** *(0.14.2 y 0.14.3, observaciones 8 y 9)*: en horizontal sobra altura sobre el panel, y se acepta. **La tabla es la protagonista**; el panel, solo sus herramientas. El panel sigue abajo, como en todas las modalidades y al alcance del pulgar, con botones de 44 px. *Descartado:* centrar el panel (saltaría de lugar al cambiar de modalidad y quedaría lejos del pulgar), llenar el hueco con texto (en la 0.8 se quitó «Pintando de verde» por redundante) y agrandar los botones hasta 56 px (se probó en la 0.14.2: en el teléfono quedaban casi del tamaño de las casillas y competían con la tabla).
- Teclado: las flechas recorren casillas, encabezados y esquina; Enter o Espacio pinta.
- El lienzo es la tabla: 10 × 10 casillas. Da para dibujos sencillos (un corazón, una cara, una casa).
- Así pueden surgir patrones propios: pintar la tabla del 5, o todos los 12. Si el niño inventa y explica sus patrones, eso sustituye a muchas curiosidades.
- **Espejo** *(acordado, ajuste de la 0.8)*. Un interruptor en el hueco debajo de la goma. Activo, todo lo pintado se refleja al otro lado del eje vertical entre las columnas 5 y 6 (la columna 1 con la 10, la 2 con la 9…). Como la tabla tiene 10 columnas, no hay columna central y cada casilla tiene su pareja: sirve para corazones y formas redondas. Refleja **en los dos sentidos**, así que se puede empezar de cualquier lado. Funciona con el toque, el arrastre, la goma y el encabezado de columna (la fila y la esquina ya son simétricas). «Deshacer» revierte el trazo con su reflejo como una sola acción.
  - **Cómo se ve que está activo:** el botón pasa de contorno (como la goma) a **lleno con el color de acento** e icono claro; no lleva anillo ni ✓, porque no es un color sino un interruptor que se combina con cualquiera. Además, en la tabla aparece el **eje como una línea discontinua** entre las columnas 5 y 6. El lector de pantalla anuncia «Espejo» presionado o no. Ni el eje ni el estado salen en las miniaturas ni en la impresión.
  - Empieza apagado al abrir la app; se conserva mientras se usa, pero no se guarda.
  - Icono: el convencional de «voltear horizontal» (dos triángulos enfrentados a los lados de una línea discontinua).
  - *Por ahora no:* espejo vertical (arriba y abajo) ni de cuatro cuadrantes. Se agregan si la prueba lo pide.
- *Más adelante, si se observa que hace falta:* un bote que rellene solo una zona del mismo color (para cambiar el fondo después de dibujar). Si llega, la esquina cambiaría de icono.

**Iconos.** Los convencionales para cada propósito, en el estilo de línea de la app: pincel (Pintar), bote de pintura (esquina), goma, flecha curva a la izquierda (Deshacer), cuadrícula de cuatro cuadrados (Mis tablas), impresora (Imprimir), más (Nueva tabla), dos hojas superpuestas (Duplicar) y bote de basura (Eliminar) y voltear horizontal (Espejo).

### 5.2 Mis tablas *(acordado, entrega 0.8)*

*Acordado (borrador 0.8):* **las obras del Taller se guardan** en el dispositivo (`localStorage`, con versión). Es una excepción explícita a «la exploración no se guarda»: un dibujo es obra del niño, y perderlo al cerrar la app frustra. Nunca sale del dispositivo. Se guarda solo, sin botón «Guardar». La modalidad sigue sin guardarse: la app siempre abre en Tabla.

- **Al entrar a Pintar** se abre la tabla en la que trabajó más recientemente. La primera vez, la tabla sencilla (sin colores).
- **«Mis tablas»** abre un diálogo, como el menú (con «×», Escape o tocando fuera).
- El primer recuadro es siempre **«Nueva tabla»** (borde discontinuo y un +): empieza desde la tabla sencilla. *Más adelante, quizá plantillas; si llegan, decorativas (bordes, marcos), nunca patrones matemáticos, para no darle hecho el descubrimiento.*
- Después, sus tablas **de la más reciente a la más antigua**, como **miniaturas** de 10 × 10 con solo los colores (sin números, encabezados, nombres ni fechas: la reconoce por cómo se ve). La abierta lleva un borde grueso, como la modalidad actual en el menú.
- Dos columnas en el teléfono en vertical; más en horizontal o en tableta. Si hay muchas, el diálogo se desplaza.
- **Tocar una miniatura** la abre y cierra el diálogo.
- *Ajuste tras probarla (0.8):* **Duplicar y Eliminar van juntos, arriba a la derecha** de cada miniatura, a la vista (no en un menú «⋮»). Son iconos **sin fondo**, para no tapar el dibujo, con un halo fino del color de fondo para que se lean sobre cualquier color, y con un área de toque de 44 px. Tocar cualquier otra parte de la tarjeta la abre. *(Se probaron en las dos esquinas, con fondo: no gustó.)* **Duplicar** crea una copia, la pone primera y la abre (para hacer una variante sin tocar el original).
- **Eliminar pide confirmación en el mismo lugar**, sin un segundo diálogo encima *(ajuste 0.8)*. Aparece un botón rojo **«Eliminar»** en el **centro de la tarjeta** y, donde estaba el bote de basura, una **✕** para cancelar. Así, un doble toque rápido sobre el bote cancela en vez de borrar. Mientras pregunta, la tarjeta se atenúa y lleva un marco discontinuo; la palabra «Eliminar» dice qué pasará, sin depender del color. Cualquier otro toque en el diálogo (también sobre la miniatura, que entonces no se abre), Escape o la ✕ cancelan; el bote de otra tarjeta pasa la pregunta a esa. Una sola tarjeta pregunta a la vez y nada se cancela solo (sin temporizador). Con teclado, el foco va primero a «Cancelar»: Enter dos veces nunca borra. Al eliminar, la tarjeta se desvanece y el foco pasa a la siguiente. *Descartado:* borrar sin preguntar con un aviso «Deshacer» temporal (depende de un temporizador y un niño puede no verlo).
- Una tabla nueva **no entra en la galería hasta tener al menos una casilla pintada**, para no llenarla de tablas en blanco.
- Al eliminar la tabla abierta se abre la siguiente más reciente; si era la única, queda una tabla sencilla nueva.
- Sin límite: cada tabla pesa menos de 1 KB.
- Riesgo conocido: un navegador puede borrar lo guardado si el sitio se usa sin instalar y pasa mucho tiempo sin abrirse. Instalada, el riesgo casi desaparece. No se resuelve por ahora.

### 5.3 Imprimir *(acordado, entrega 0.8.1; absorbe la 0.8.2)*

*Acordado (borrador 0.8):* imprimir es **fabricar un recurso**, no imprimir la pantalla. Se imprime una hoja que la app arma solo para eso; nada más de la página sale en el papel.

- «Imprimir», en el panel de Pintar, abre un **diálogo de preparación**, no la impresión directa:
  - **Título** sugerido en el idioma de la app: «Tabla pitagórica de ___». El niño o el adulto escribe el nombre si quiere; si queda vacío, sale «Tabla pitagórica». Se guarda **solo el nombre** (uno para todas las tablas, en el dispositivo), y aparece ya escrito la próxima vez; se puede cambiar. La frase sale de las traducciones, así que el título sigue al idioma.
  - **Copias por hoja:** de 1 a 4 del **mismo diseño**, cada una en un cuarto de la hoja (ver la revisión de la 0.8.1, abajo). *Primero se planteó 1 grande o 4 copias, en la 0.8.2.*
  - **Vista previa** dentro del diálogo, porque la del sistema cambia mucho entre dispositivos.
  - «Imprimir» abre el diálogo del sistema (`window.print()`); desde ahí también se puede guardar como PDF. Sin conexión y sin librerías.
- La tabla se imprime **siempre con los productos y con su diseño**: tal como él la hizo, para usarla. *Descartado (borrador 0.8):* «Imprimir en blanco» (sin productos).
- **Tamaño carta** por ahora. Con 4 por hoja, cada tabla mide unos 10.8 × 14 cm (casillas de unos 8–9 mm), con **líneas de corte** discontinuas y margen alrededor para recortar y plastificar.
- La hoja siempre en claro, con los colores pintados forzados (`print-color-adjust: exact`); aun así, algunos diálogos tienen la casilla «Gráficos de fondo».
- Se prueba desde el teléfono (la app instalada) y desde la computadora.
- *Entregado en la 0.8.1:*
  - En el panel, «Imprimir» se suma a «Mis tablas», y **«Deshacer» queda como la flecha sola** (botón redondo, nombre accesible «Deshacer»), para que las tres acciones quepan en una fila en un teléfono de 360 px o más. En pantallas más angostas, «Imprimir» pasa a una segunda fila.
  - El diálogo: el campo «Nombre (opcional)», la vista previa con las proporciones de una hoja carta, una nota breve («Si no salen los colores, activar «Gráficos de fondo» en las opciones de impresión») y el botón «Imprimir». Al abrirlo, el foco va al botón y no al campo, para que el teclado del teléfono no tape la vista previa. Enter en el campo también imprime.
  - La vista previa **es la misma hoja** que se imprime, a escala: sus medidas son fracciones del ancho de su contenedor. En papel, el título y la tabla van centrados en la página, como un póster, y la tabla mide unos 16.5 cm de ancho.
  - El nombre se guarda en las preferencias al imprimir (si se borra, se olvida). Los productos de la hoja se leen a través de `cellView`, como en la pantalla.
- *Revisión de la 0.8.1, tras probarla (acordada):* la tabla grande ocupaba toda la hoja, y el uso real es otro: **tarjetas para plastificar.** Por ejemplo, dos copias para pegar espalda con espalda antes de plastificar, o cuatro, para tener una en la escuela y otra en casa por si se pierde.
  - **Siempre tablas de un cuarto de hoja** (unos 10.8 × 14 cm; la tabla, de unos 9 cm, con casillas de unos 8 mm). **Copias por hoja: 1, 2, 3 o 4**, con la píldora de siempre; se acomodan de izquierda a derecha y de arriba abajo, cada una con su título.
  - **Líneas de corte** discontinuas alrededor de cada copia (un borde compartido se dibuja una vez), con margen dentro de cada cuarto para que el plástico selle.
  - **Se quita la tabla grande** en toda la hoja. Si alguien la pide, volvería como opción «Grande». La 0.8.2 desaparece del plan: queda absorbida aquí.
  - La **vista previa ocupa todo el ancho** del diálogo, alineada con el campo y el botón. El botón «Imprimir» queda **fijo al pie** del diálogo, siempre visible aunque la vista previa se desplace, y la nota sobre «Gráficos de fondo» va debajo, más pequeña. La copia de la vista previa recuerda la elección mientras la app está abierta; no se guarda.
  - **Panel de Pintar:** los colores, la goma y el espejo quedan arriba, igual que antes. Debajo van **tres iconos centrados, sin texto:** ↶ Deshacer, ▦ Mis tablas y 🖨 Imprimir. Son botones redondos con contorno, distintos de las muestras rellenas, y cada uno tiene su nombre para el lector de pantalla. Caben en cualquier ancho. *Riesgo aceptado:* el icono de «Mis tablas» es el menos obvio, pero solo abre un diálogo con ese título. *Espejo:* sigue en la paleta, porque cambia lo que hace el dedo, igual que el color y la goma. La fila de abajo actúa sobre el dibujo completo.
  - **Paneles centrados en vertical:** el mismo espacio arriba y abajo del contenido, y el de la barra de gestos aparte. Se aplica a todos los paneles.
  - **Diálogos:** su altura máxima ahora descuenta el margen superior. Antes, en pantallas bajas, el diálogo pasaba del borde inferior.

## 6. Ideas para después de la primera prueba

| Idea | Interacción propuesta | Sección probable | Qué conviene observar |
|---|---|---|---|
| Preparar actividad | Aplicar con un toque la configuración de una actividad de la sección 6.1 | Por decidir | Si el adulto la usa |
| De la curiosidad al pincel | La curiosidad muestra el patrón ya marcado, con su pregunta. Después, el niño lo **reproduce pintando** en el Taller, sin que se lo marquen. Por ejemplo, un botón «Pintarlo yo» que abre una tabla nueva en Pintar | Curiosidades → Taller | Si después de ver un patrón quiere reproducirlo, o si prefiere descubrirlo pintando desde el principio |

Resueltas: **Fichas inspiradas en Montessori** pasa a ser la modalidad Construir (sección 3.5, entregas 0.15.x). **Contar de n en n** (mostrar los valores intermedios del recorrido) ya está en la pestaña Números de Suma (sección 3.2): cada «+» marca en la fila el siguiente subtotal (3, 6, 9, 12). La Tabla sigue sin mostrarlos (sección 3.1), así que Suma es el puente entre contar casillas y sumar. Falta observar si el niño la usa así.

Descartadas: **Saltos** (recta numérica, sección 3.6) y **Seguimiento con dos dedos** (redundante con las guías), **Ventanas reversibles** (redundante con Tapar) y **Lápices de colores** como instrumento aparte (es el Taller).

**Fichas extraíbles** *(resuelta en la 0.15 como Construir, sección 3.5)*. Se conservan la bandeja, arrastrar o tocar y después tocar el destino, y la validación por valor. No entra que el adulto elija qué casillas vaciar: «Tabla del n» cubre el caso de una fila, y se reconsidera si la prueba lo pide.

### 6.1 Actividades breves para hacer juntos

| Sección | Preparación | Pregunta | Idea que se busca descubrir |
|---|---|---|---|
| Entender | Tapar 7 × 8 | ¿Qué casillas vecinas te ayudan a saberlo? | Usar productos conocidos |
| Entender | Suma con 3 × 8 | ¿Cuántas sumas hacen falta para llegar? | Multiplicar es sumar grupos iguales |
| Curiosidades | Intercambiar con 3 × 8 | ¿Cuál de los dos recorridos requiere menos sumas? | Conmutatividad |
| Curiosidades | Comparar 2, 4 y 8 | ¿Cómo obtienes cada columna a partir de la anterior? | Dobles sucesivos |
| Curiosidades | Comparar 2, 5 y 7 | ¿Qué pasa si sumas los dos primeros resultados de cada fila? | Descomposición del 7 |
| Curiosidades | Comparar 1, 9 y 10 | ¿Qué le quitarías a la tabla del 10 para obtener la del 9? | Compensación |
| Curiosidades | Múltiplos de 6 | ¿Por qué se marca 2 × 3? | Un producto puede ser múltiplo de 6 aunque ninguno de sus factores lo sea |
| Taller | Pintar la tabla del 5 | ¿Qué dibujo forma? ¿Y la del 9? | Regularidades vistas por uno mismo |
| Taller | Pintar 3 × 8 | ¿Dónde hay otro 24 del otro lado de la diagonal? ¿Y para 2 × 7? | La tabla es un espejo |
| Taller | Pintar todos los resultados impares | ¿Qué dibujo queda? ¿Qué tienen en común sus filas y columnas? | Impar × impar = impar |
| Taller | Pintar los que terminan en 0 o en 5 | ¿En qué filas y columnas están? | Tablas del 5 y del 10 |
| Taller | Pintar la diagonal y sus vecinas en diagonal | Compara 25 y 24, 36 y 35. ¿Pasa siempre? | Vecinos del cuadrado |
| Entender | Tabla con la fila del 9 | Mira las decenas y las unidades. ¿Qué pasa? | La tabla del 9 |

*Cómo guiar (0.8.3):* el adulto plantea la pregunta y deja que el niño pinte. No le dice el patrón: si no lo ve, pregunta otra cosa («¿Y en la fila de abajo?») o lo deja para otro día. Se pinta en una **tabla nueva** (Mis tablas → Nueva tabla), así el dibujo queda guardado y se puede imprimir.

### 6.2 Guía de observación para la prueba en familia *(propuesta, 0.8.3)*

Una sesión corta, sin obligación de hacerlo todo. El niño decide cuándo parar. Se anota lo que hace, no si acierta.

| Orden | Actividad | Qué anotar |
|---|---|---|
| 1 | **Tabla:** pedirle 7 × 6 y después 6 × 7 | Qué estrategia usa cada vez (contar, encabezados, de memoria). Si comenta que dan lo mismo |
| 2 | **Suma:** 3 × 8, que construya la suma con «+» | Si anticipa el siguiente subtotal antes de tocar. Si la relaciona con contar casillas |
| 3 | **Tapar:** 7 × 8, y después «Otra al azar» | Si usa las casillas vecinas como pista. Si juega varias seguidas o revela enseguida. Si pide llevar la cuenta |
| 4 | **Intercambiar:** 3 × 8 | Si pregunta «¿por qué da lo mismo?». Si entiende que las dos sumas terminan en la misma casilla |
| 5 | **Taller:** una o dos actividades de pintar de la sección 6.1 (el espejo y los impares primero) | Qué patrón le interesa. Si quiere repetirlo con otros números. Si quiere imprimirlo |

Después de la sesión, las respuestas se pasan a la sección 1.1 como una observación nueva. Deciden:
- si Intercambiar pasa a Entender (si lo usa como estrategia para obtener un resultado);
- si «Otra al azar» se queda en Tapar;
- qué patrones de la sección 4.5 se convierten en curiosidades;
- si hace falta «De la curiosidad al pincel».

## 7. Implementación incremental

Vite, TypeScript, HTML y CSS Grid para la tabla. Pointer Events para el arrastre y controles HTML para las acciones equivalentes mediante toque o teclado. SVG para representaciones geométricas posteriores.

| Entrega | Resultado que se puede probar | Estado |
|---|---|---|
| 0.1 | Tabla 1–10 con regla horizontal, guía vertical, cruce enmarcado, franja de resultado y teclado | Entregada |
| 0.2 | PWA: instalable, funciona sin conexión, aviso «Disponible sin conexión», preferencias locales | Entregada |
| 0.3 | Ver como suma: paso a paso, añadir y quitar grupo, intercambiar | Entregada |
| 0.4 | Menú (Tabla y Suma como modalidades) y ajustes con engranaje (idioma) | Entregada |
| 0.5 | Tapar y revelar, como modalidad; ninguna modalidad tiene «Cerrar» | Entregada |
| 0.6 | **Reorganización.** Menú en tres secciones (el Taller, visible con «Próximamente»). «Intercambiar» sale de la tarjeta de Suma y pasa a Curiosidades como modalidad propia (sección 4.1) | Entregada |
| 0.7 | **Suma con pestañas Números y Cuadrados** (el rectángulo sobre la tabla, sección 3.4) | Entregada |
| 0.7.1 | Tapar: al revelar, la operación con su resultado aparece donde estaba «Revelar»; pulsación larga en los botones (sección 3.3) | Entregada |
| 0.7.2 | Tapar: «Otra al azar», con las asas deslizándose de forma irregular hasta una pregunta tapada (sección 3.3) | Entregada |
| 0.8 | **Taller: Pintar y Mis tablas.** Paleta de 8 colores y goma, esquina que pinta todo, Deshacer, Espejo, galería con miniaturas, duplicar y eliminar; los dibujos se guardan en el dispositivo (secciones 5.1 y 5.2) | Entregada |
| 0.8.1 | Imprimir: diálogo de preparación con título «Tabla pitagórica de ___», de 1 a 4 copias de un cuarto de hoja carta con líneas de corte, y vista previa (sección 5.3; absorbe la antigua 0.8.2) | Entregada |
| 0.8.2 | Respuestas del padre (observación 4) en el GDD; Intercambiar alineado con la Suma por la fila: los dos recorridos llegan al mismo cruce (sección 4.1) | Entregada |
| 0.8.3 | Solo documento: patrones candidatos a curiosidades (sección 4.5), actividades de pintar (sección 6.1) y guía de observación (sección 6.2) | Entregada |
| 0.9 | Prueba en familia con la guía de la sección 6.2 y ajustes según lo observado | Aprobada (sin observaciones nuevas registradas) |
| 0.10 | **Gemelas**: primera curiosidad con el modelo (pregunta, buscar, «Mostrar», otra pregunta), sección 4.1.1 | Entregada |
| 0.10.1 | Gemelas: «Imprimir para doblar», una hoja con la tabla grande, la pregunta marcada y la línea de doblez, para comprobar el espejo a contraluz (sección 4.1.1) | Entregada |
| 0.11 | **Diagonal**: los números cuadrados, con el modelo de curiosidad; «Crecer» agrega la L (saltos impares) y fuera de la diagonal se ve un rectángulo (sección 4.1.2) | Entregada |
| 0.12 | **Rutas**: la modalidad y la operación en la dirección (`#sum/7x6`); refrescar las conserva, un enlace las abre y «atrás» vuelve a la modalidad anterior (sección 2.4) | Entregada |
| 0.12.1 | **Compartir** en el menú: hoja de compartir del sistema o copiar el enlace; los avisos breves ya no tapan el panel (sección 2.4) | Entregada |
| 0.13 | **Ajustes tras usarla en horizontal** (observación 5): resultado grande y centrado; titular doble en Intercambiar; diagonal discontinua; «Imprimir para doblar» con las dos gemelas y «Varias parejas»; − / + en Diagonal; «Nueva» en Pintar, que se deshace (secciones 2.1, 4.1, 4.1.1, 4.1.2 y 5.1) | Revisada (observación 6) |
| 0.14 | **Ajustes tras revisar la 0.13** (observación 6): las dos operaciones de Intercambiar una sobre la otra; «Toda la fila» en lugar de «Varias parejas»; Diagonal con dos toques por paso en los dos sentidos; panel de Pintar agrupado por función e igual en las dos orientaciones (secciones 4.1, 4.1.1, 4.1.2 y 5.1) | Revisada (observación 7) |
| 0.14.1 | Diagonal: un toque por paso; la L aparece hueca y se rellena al crecer, y se vacía y desvanece al achicar (sección 4.1.2) | Revisada (observación 8) |
| 0.14.2 | La línea de la diagonal se corta alrededor del número; la L de Diagonal un poco más rápida; panel de Pintar más grande en horizontal (secciones 4.1.1, 4.1.2 y 5.1) | Revisada (observación 9) |
| 0.14.3 | Pintar: los botones vuelven a 44 px en horizontal; la tabla es la protagonista (sección 5.1) | Aprobada |
| 0.14.4 | Diagonal: la L crece y se va con la misma transición que Cuadrados en Suma (sección 4.1.2) | Aprobada |
| 0.15.0 | Solo documento: Construir en el GDD (secciones 3.5, 6 y 9) y en CLAUDE.md | Aprobada |
| 0.15.1 | Construir: lógica pura y estado (`src/build.ts`: fichas por valor, colocar, quitar, comprobar, desarmar), `cellView` sin revelar el producto, guardado de la construcción Libre. Pruebas | Aprobada |
| 0.15.2 | Construir: panel con «Comprobar» y «Desarmar» (confirmación en el mismo lugar); bandeja con pilas y siluetas, que se desplaza si no cabe; colocar por toque y teclado; entrada en el menú y ruta `#build`. La píldora «Libre \| Tabla del…» se pasa a la 0.15.6, con su segunda opción. En horizontal, 8 columnas en lugar de 9 (fichas de unos 42 px) | Aprobada |
| 0.15.3 | Construir: arrastre con imán al hueco libre más cercano; la ficha flota sobre el dedo y se asienta cerca del hueco; las guías y la franja marcan el destino; en una bandeja que se desplaza, apoyar el dedo levanta la ficha | Aprobada |
| 0.15.4 | Construir: animación al colocar (trazo por los bordes de la casilla) | Aprobada |
| 0.15.5 | Construir: Comprobar y Desarmar con física (Matter.js, carga diferida y guardada para usar sin conexión) | Aprobada |
| 0.15.6 | Construir: píldora «Libre \| Tabla del…»; n se elige con los números del 1 al 10 en el lugar de la bandeja; solo la fila n tiene huecos y la bandeja muestra sus 10 pilas | Aprobada |
| 0.15.7 | Construir: trazo por el borde de la fila en «Tabla del n» al comprobarla completa y sin errores; la ficha quitada con un toque vuela a su pila | Aprobada |
| 0.15.8 | Vista previa al compartir (Open Graph): imagen de la tabla con las guías, título y descripción; la app pasa a llamarse «Mi laboratorio de la tabla pitagórica» | Aprobada |
| 0.15.9 | Construir: confirmación de «Desarmar» en su propio lugar (botón rojo y ×, «Comprobar» atenuado, 400 ms contra el doble toque); en horizontal, sin desplazamiento de la página con la barra del navegador visible | Aprobada |
| 0.16.0 | Portada: solo en la primera visita a la dirección sin ruta (nunca con ruta ni instalada), ilustración, título, una frase y «Entrar»; «Acerca de» en el menú la vuelve a abrir con «Volver»; acertijo de la ficha 28 con dedicatoria; la ilustración pasa a ser la vista previa al compartir | Aprobada |
| Después | Mismo resultado, Múltiplos, Comparar, según lo que se observe | — |

*Reordenado en el borrador 0.5:* se detiene la entrega de Patrones (Espejo, Mismo resultado, Múltiplos) que estaba prevista para la 0.6. Eran curiosidades y desplazaban lo que responde a la inquietud original. Primero se completa Entender, luego el Taller, y las curiosidades esperan a la prueba real.

### Arquitectura

TypeScript sin framework, con pocas capas:

- **Matemática:** funciones puras, sin DOM (`src/math.ts`: `product`, `repeatedSum`, `randomCell`, `twinQuestions`; cuando hagan falta, `factorPairs` e `isMultiple`). La lógica de Construir también es pura y va aparte (`src/build.ts`: fichas por valor, colocar, quitar, comprobar y desarmar).
- **Estado:** un único objeto plano con acciones y suscriptores, sin librería. La modalidad (`mode`) vive aquí; el estado de exploración no se guarda.
- **Selector `cellView(state, r, c)`:** la única fuente de lo que muestra cada casilla (número o «?», marcas, recorrido, seleccionada). La tabla, la franja, las etiquetas ARIA y las explicaciones leen el producto **solo** a través de él. Así la regla de ocultación se garantiza en un único lugar.
- **Presentación:** las celdas se crean una sola vez y después solo se actualizan sus atributos `data-*`. El aspecto lo resuelve el CSS.
- **Instrumentos:** traducen Pointer Events y teclado en acciones.
- **Preferencias:** separadas de la exploración, en `localStorage` con número de versión. Los dibujos del Taller se guardan aparte, también con versión (`pt-game:drawings`, sección 5.2), y la construcción Libre de Construir también (`pt-game:build`, sección 3.5).

No se crean abstracciones (registros de modalidades, plugins) hasta que haya tres casos reales. Con las tres secciones, la lista del menú pasa a ser datos (sección y modalidades); sigue sin hacer falta un registro.

### Reglas técnicas

- Separar los factores reales, la selección, la visibilidad de las casillas y la presentación. Calcular cada producto a partir de sus dos factores.
- Incluir manifiesto, iconos y un service worker que guarde todos los recursos esenciales. Evitar fuentes y servicios externos en tiempo de ejecución. Se usan fuentes del sistema. *(0.15:)* una biblioteca solo entra si simplifica de verdad, se justifica y se acuerda, va incluida en la app (nunca desde un CDN) y se carga solo donde se usa; la primera es Matter.js en Construir (sección 3.5). El service worker lo genera `vite-plugin-pwa` al compilar. El registro está escrito a mano (`src/pwa.ts`).
- Textos de la interfaz en `src/i18n/es.ts` y `src/i18n/en.ts`, con tipos que avisan si falta una clave. No hay textos visibles en el código y no se usa librería de traducción.
- Colores como variables CSS con `light-dark()` y `color-scheme: light dark`. Cada elemento visual se comprueba en los dos temas. La hoja de impresión usa siempre colores claros.
- Las guías usan `touch-action: none` solo en las zonas que se arrastran, además de captura del puntero y ajuste a cada casilla.
- La primera carga requiere conexión. Mostrar «Disponible sin conexión» solo después de verificar la caché completa. Una actualización incompleta debe conservar la versión funcional anterior.
- **Política de actualización:** la versión nueva se descarga en segundo plano y se aplica solo cuando la app pasa a segundo plano, así que nunca se recarga mientras se usa.
- Toda acción de arrastre tiene alternativa por toque y por teclado. Evitar depender de gestos simultáneos, color, sonido o vibración.

## 8. Cómo decidir si funciona

Antes de ampliar el proyecto, observar una sesión corta en un teléfono real. Dejar que el niño intente cada tarea sin indicarle dónde tocar. Anotar en papel qué le resulta confuso, sin incorporar analítica a la aplicación.

- ¿Puede fijar la fila del 7 y desplazar la guía hasta el 8 sin perder la fila ni que el dedo le tape la respuesta?
- ¿Descubre por sí solo que puede arrastrar la guía desde el cruce y no solo desde el encabezado?
- ¿Puede explicar cómo se obtiene 4 × 6 con la suma o con el rectángulo?
- ¿Puede predecir un producto tapado y decir cómo lo dedujo?
- ¿Encuentra cada modalidad en su sección sin ayuda?
- ¿Pinta y consigue imprimir su tabla (con ayuda del adulto para la impresora)?

### Comprobaciones antes de entregar

1. Verificar los 100 productos y el intercambio de factores, incluida la diagonal.
2. Comprobar los recorridos de 1 × 1, 4 × 6 y 10 × 10, también al retroceder.
3. En Tapar, confirmar que el producto no aparece en la casilla, la franja, ARIA ni las regiones en vivo.
4. Cerrar la aplicación, activar modo avión y abrirla de nuevo. Probar todas las herramientas entregadas.
5. Probar en vertical y horizontal, con teclado y con un solo dedo, en español e inglés, con tema claro y oscuro.
6. Cambiar entre las modalidades con 4 × 6. Comprobar que hay una sola modalidad activa y que la selección sigue en 4 × 6.
7. Elegir una modalidad, consultar otro producto y reabrir la aplicación sin conexión. Confirmar que empieza en Tabla y que conserva el idioma elegido.
8. En Pintar: cerrar y reabrir la app (también sin conexión) y confirmar que se abre el último dibujo; Deshacer, Duplicar y Eliminar. Desde la 0.8.1: vista previa de impresión en claro y en oscuro; la hoja muestra solo el título y la tabla; probar desde el teléfono y desde la computadora.
9. En Construir *(desde la 0.15)*: confirmar que el producto real no aparece en un hueco, la franja, ARIA ni al marcar el destino del imán (la franja dice «4 × 6», sin producto). En modo avión, «Comprobar» y «Desarmar» funcionan, es decir, Matter.js quedó guardada por el service worker. Con movimiento reducido, sin temblor ni física. Cerrar y reabrir la app conserva la construcción Libre, y «Tabla del n» no la toca. Colocar arrastrando, tocando y con teclado.

**Criterio para ampliar el proyecto.** Si el niño encuentra el resultado pero no logra explicar cómo se obtiene, revisar primero Entender antes de agregar curiosidades. Si dos modalidades producen la misma experiencia, conservar la más sencilla.

## 9. Registro de decisiones

### Acordadas

| Decisión | Origen |
|---|---|
| Filosofía: sin anuncios, cuentas ni datos; funciona sin conexión; sin gamificación; divulgación progresiva | Visión inicial |
| Vite + TypeScript + HTML semántico + CSS Grid + SVG + Pointer Events, sin framework y con pocas dependencias | Visión inicial |
| Desarrollo en iteraciones pequeñas, aprobadas una a una | Visión inicial |
| Instrumento base: regla horizontal fija sobre la fila y guía vertical que avanza casilla por casilla (sección 3.1) | Observación 1 (§1.1) |
| No mostrar valores intermedios durante el recorrido | Observación 1 (§1.1) |
| Primer factor = fila, segundo factor = columna | Observación 1 (§1.1) |
| Repositorio git, con un commit por cada iteración aprobada | 14/12/2026 |
| Repositorio público en GitHub con licencia MIT, y publicación en GitHub Pages con GitHub Actions al hacer push a `main` (solo si pasan las pruebas) | 14/12/2026 |
| `vite-plugin-pwa` como dependencia de desarrollo; registro del service worker escrito a mano | 0.2 |
| Suma: tarjeta que empieza en cero, con «+» y «−»; sin carrusel | 0.3 |
| La tabla manda en tamaño: casillas más grandes, y suma y resultado a unas 1.4 veces los números de la tabla; tarjeta de la suma compacta | 0.3, tras probarla |
| Suma tiene solo dos pestañas (Números y Cuadrados). Se descartan Saltos y sumar con el total tapado; «Contar de n en n» queda resuelta por Números | 0.7 (secciones 3.3, 3.4, 3.6 y 6) |
| ~~Dirección de la suma: convención «fila = grupos» (baja por la columna)~~ Reemplazada por la propuesta de 0.6: la suma recorre la fila | 0.3 |
| La pantalla principal es solo la tabla con las guías; toda función es una modalidad opcional del menú | Borrador 0.4 |
| Menú: una modalidad a la vez; la app siempre empieza en Tabla, sin recordar la última modalidad | Borrador 0.4 |
| Ajustes con un engranaje, aparte del menú; por ahora solo el idioma (Español, English, Según el dispositivo), aplicado al instante sin recargar | Borrador 0.4 |
| Un solo botón en la pantalla, el del menú, arriba a la derecha; los ajustes pasan a ser la última entrada del menú, tras un separador, con un engranaje | 0.6, tras probarla |
| Todo diálogo se cierra con «×» en la cabecera (además de Escape y tocar fuera) | 0.6, tras probarla |
| La modalidad actual se marca solo con el borde (sin ✓) | 0.6, tras probarla |
| Toda píldora (selector de opciones) se anima al cambiar y se puede arrastrar con el dedo como un interruptor; también responde al toque y a las flechas (sección 2.2, regla 11) | 0.7 |
| Tapar: modalidad que tapa solo el cruce de las guías, con «Revelar»; mover una guía es otra pregunta; el reflejo queda como pista | 0.5 |
| Ninguna modalidad tiene «Cerrar» en su panel: se cambia de modalidad solo desde el menú | 0.5, tras probarla |
| **Tres secciones:** Entender el resultado, Curiosidades y Taller (pintar e imprimir). El menú se agrupa así | Borrador 0.5 |
| Prioridad: Entender primero; Curiosidades de una en una y según la prueba real | Borrador 0.5 |
| «Intercambiar» sale de la tarjeta de Suma y pasa a Curiosidades, conservando la comparación de las dos sumas | Borrador 0.5 |
| Se detiene la entrega de Patrones (Espejo, Mismo resultado, Múltiplos) prevista para la 0.6 | Borrador 0.5 |
| Espejo se descarta: queda incluido en Mismo resultado | Borrador 0.5 |
| Taller: el niño pinta la tabla con colores y puede imprimirla | Borrador 0.5 |
| Plan: 0.6 reorganización (secciones e Intercambiar), 0.7 Grupos, 0.8 Taller, 0.9 prueba en familia | 0.6 |
| Grupos no es una modalidad: es la pestaña **Cuadrados** de Suma (pestañas Números y Cuadrados, siempre empieza en Números, no se guarda). Rectángulo sobre la tabla, construido columna a columna con el mismo «+»; dentro, cuadrados llenos en vez de números, y la fila recorrida conserva el subtotal | 0.7 |
| Tapar pertenece a Entender, no a Curiosidades | 0.6 |
| El menú muestra siempre las tres secciones; las modalidades planificadas que aún no existen aparecen desactivadas con «Próximamente» | 0.6 |
| Intercambiar: dos sumas completas a la vez, sin control para alternar | 0.6 |
| **La suma recorre la fila**: 3 × 4 = 3 + 3 + 3 + 3, «3 sumado 4 veces» (era propuesta desde la 0.6) | 0.8.2, observación 4 (sección 3.2) |
| Lectura escolar: «7 × 6» es «7 grupos de 6»; así lo dicen las etiquetas de accesibilidad | 0.8.2, observación 4 |
| Intercambiar por la fila: la fila (●) y la columna (◆) llegan al mismo cruce, con títulos «4 sumado 6 veces» y «6 sumado 4 veces»; sin reflejo | 0.8.2 (sección 4.1) |
| Ganar espacio para la tabla solo si no aparece scroll | 0.8.2, observación 4 |
| Gemelas: «Imprimir para doblar» después de «Mostrar», junto a «Otra pregunta»; hoja carta con una tabla grande, la pregunta marcada y la línea de doblez hasta el borde (sin recortar); comprobar a contraluz | 0.10.1 (sección 4.1.1) |
| Gemelas: preguntar solo productos que aparecen dos veces; las guías se guardan y tocar busca; nombre «Gemelas» para no chocar con el «Espejo» de Pintar | 0.10 (sección 4.1.1) |
| Guía de observación para la prueba en familia | 0.8.3 (sección 6.2) |
| Diagonal: se llena al «Mostrar», columna a columna; «Crecer» hasta 10 × 10 con la L hueca; fuera de la diagonal, rectángulos; las guías se guardan como en Gemelas; en Curiosidades | 0.11 (sección 4.1.2) |
| Dobles (7 × 2 → 7 × 4 → 7 × 8): planteada con el modelo, en Entender; **aplazada** | 0.11 (sección 4.4) |
| Mismo resultado aporta poco si solo busca casillas; se replantearía como «Rectángulos de 24», con la pestaña Cuadrados | 0.11 (sección 4.2) |
| **Modelo de curiosidad:** pregunta → buscar → comprobar («Mostrar») → otra pregunta → pintarlo. Una pregunta a la vez, con una casilla de referencia; el patrón lo revela el niño; sin error ni puntaje | 0.8.3 (sección 4) |
| En horizontal, la tabla va a la izquierda y el resultado y la tarjeta a la derecha | 0.3 |
| En horizontal, el resultado va grande y centrado en el espacio libre de la columna derecha; los paneles redondean las dos esquinas | 0.13 (sección 2.1) |
| Intercambiar: el resultado muestra las dos operaciones; se conservan las dos sumas; sin píldora | 0.13 (sección 4.1) |
| La diagonal de Gemelas y Diagonal es discontinua, en el segundo color | 0.13 (sección 4.1.1) |
| Imprimir para doblar: se marcan la pregunta y su gemela; «Varias parejas» con figuras simétricas (reemplazada en la 0.14) | 0.13 (sección 4.1.1) |
| Diagonal: control − / + de 1 × 1 a 10 × 10 en lugar de «Crecer» | 0.13 (sección 4.1.2) |
| Pintar: botón «Nueva» en el panel; «Deshacer» vuelve al dibujo anterior | 0.13 (sección 5.1) |
| Intercambiar: las dos operaciones una sobre la otra, con su marca (● y ◆) y los «=» alineados, también en vertical | 0.14 (sección 4.1) |
| Imprimir para doblar: «Toda la fila» (la fila y la columna del primer factor) reemplaza a «Varias parejas»; la misma pregunta imprime siempre la misma hoja | 0.14 (sección 4.1.1) |
| Diagonal: un toque por paso; la L se marca con una animación (hueca y luego llena al crecer; hueca y luego se desvanece al achicar); el 10 × 10 queda completo. Reemplaza los dos toques de la 0.14 | 0.14.1 (sección 4.1.2) |
| Diagonal: la L usa la transición de la pestaña Cuadrados de Suma (los cuadrados crecen a la vez; al quitarlos, los números vuelven con un leve salto), sin recuadro de otro color. Reemplaza la animación de la 0.14.1 | 0.14.4, observación 10 (sección 4.1.2) |
| Panel de Pintar igual en las dos orientaciones: colores, goma y Espejo arriba; «Deshacer» solo; Nueva, Mis tablas e Imprimir juntos | 0.14 (sección 5.1) |
| La línea de la diagonal se corta en el centro de cada casilla con número: nunca cruza un número (Gemelas y Diagonal) | 0.14.2 (sección 4.1.1) |
| Pintar en horizontal: el panel sigue abajo, no se centra, y sus botones miden 44 px como en vertical; la tabla es la protagonista. Se descarta agrandarlos (probado en la 0.14.2) | 0.14.3 (sección 5.1) |
| Actualizaciones: se descargan en segundo plano y se aplican solo cuando la app pasa a segundo plano | 0.2 |
| Todo el código en inglés (identificadores, comentarios, archivos, commits) | 14/12/2026 |
| Interfaz en español e inglés desde la primera versión; idioma inicial según el dispositivo | 14/12/2026 |
| La app sigue el tema claro u oscuro del dispositivo, sin selector manual | 14/12/2026 |
| Registro de la interfaz en español: infinitivo impersonal («Tocar una casilla») | 14/12/2026 |
| Orientación principal: vertical | 14/12/2026 |
| Guías siempre visibles: las asas descansan en el margen hasta que se usan | 14/12/2026 |
| `vitest` como dependencia de desarrollo | 14/12/2026 |
| Taller con una sola modalidad, **Pintar**; «Imprimir» y «Mis tablas» son botones de su panel | Borrador 0.8 (sección 5) |
| Paleta fija de 8 colores claros (rojo, naranja, amarillo, verde, azul, morado, rosa y café) y una goma; sin selector libre; la elegida con borde grueso y ✓ | Borrador 0.8 (sección 5.1) |
| Pintar: tocar, arrastrar en cualquier dirección, encabezado (fila o columna) y esquina (toda la tabla); «Deshacer» por acción completa; encabezados siempre neutros; sin «Borrar todo»; el bote por zonas, más adelante si se observa | Borrador 0.8 (sección 5.1) |
| Las obras del Taller se guardan en el dispositivo (excepción a «la exploración no se guarda»); al entrar a Pintar se abre la última | Borrador 0.8 (sección 5.2) |
| «Mis tablas»: diálogo con «Nueva tabla» y miniaturas sin nombre, de la más reciente a la más antigua; abrir, duplicar y eliminar (con confirmación); una tabla en blanco no entra en la galería | Borrador 0.8 (sección 5.2) |
| Imprimir fabrica un recurso: diálogo con título «Tabla pitagórica de ___» (se recuerda un solo nombre), vista previa, siempre con productos, tamaño carta, de 1 a 4 copias de un cuarto de hoja con líneas de corte (sin tabla grande). Se descarta «Imprimir en blanco» | Borrador 0.8; copias, revisión de la 0.8.1 (sección 5.3) |
| Iconos: los convencionales para cada propósito, en el estilo de línea de la app | Borrador 0.8 |
| Pintar: interruptor «Espejo» (simetría izquierda-derecha entre las columnas 5 y 6, en los dos sentidos); activo, botón relleno y eje discontinuo en la tabla; apagado al abrir la app | 0.8 (sección 5.1) |
| Plan del Taller: 0.8 Pintar y Mis tablas, 0.8.1 Imprimir (de 1 a 4 copias por hoja; absorbe la antigua 0.8.2) | Borrador 0.8; revisión de la 0.8.1 |
| Panel de Pintar: paleta, goma y espejo arriba; debajo, ↶ ▦ 🖨 solo con iconos, centrados | Revisión de la 0.8.1 (sección 5.3) |
| Rutas con almohadilla (`#sum/7x6`): modalidad y operación en la dirección; «atrás» vuelve a la modalidad anterior; mover las guías no crea entradas en el historial. Diseño acordado en la 0.6; **implementado en la 0.12** para mostrar la app a más gente y recibir opiniones | 0.6, tras probarla; 0.12 (sección 2.4) |
| «Compartir» en el menú: botón redondo con icono, junto al de «Ajustes» (último) en una fila centrada debajo del separador; hoja de compartir del sistema o, si no existe, copiar el enlace; solo el título y el enlace, nunca la operación con su resultado; icono de tres puntos unidos | 0.12.1 (sección 2.4) |
| «Otra al azar» se queda en Tapar; no hay sección propia de juegos | 16/12/2026 (sección 3.3) |
| Fuera del Taller, la tabla no lleva color decorativo | 19/12/2026 (sección 5) |
| Tabla siempre completa en pantalla, sin zoom ni desplazamiento, en la primera versión | 19/12/2026 (sección 2.1) |
| Quitar «Pares e impares» de Múltiplos de 2; los impares se prueban como patrón propio, pintando | 19/12/2026 (secciones 4.3 y 4.5) |
| Un enlace abre la pregunta, nunca la respuesta: no viajan el paso de la suma, «Revelar» ni «Mostrar». En Gemelas la casilla tiene que ser una pregunta válida; en Diagonal vale cualquiera; Pintar es solo `#paint` | 0.12 (sección 2.4) |
| **Construir**, en Entender junto a Tapar: la tabla vacía se reconstruye con fichas; bandeja de 42 pilas ascendentes (7 columnas en vertical, 8 en horizontal desde la 0.15.2, fichas de 44 px); la altura de la pila dice cuántas quedan y la pila agotada deja su silueta; validación por valor; arrastrar o tocar pila y hueco, y teclado; tocar una ficha puesta la devuelve | 0.15.0 (sección 3.5) |
| Construir: imán al hueco libre más cercano, nunca solo al correcto; la ficha flota sobre el dedo y las guías y la franja («4 × 6») marcan el destino | 0.15.0 (sección 3.5) |
| Construir: sin aviso inmediato; «Comprobar» levanta y hace temblar todas las fichas y caen solo las equivocadas; el hueco vacío marca el error, sin rojo ni ✕; «Desarmar» con confirmación en el mismo lugar (desde la 0.15.9, en su propio lugar: botón rojo «Desarmar» y ×, con 400 ms contra el doble toque); trazo por los bordes de la casilla al colocar, igual para acierto y error | 0.15.0 (sección 3.5) |
| Construir: física con **Matter.js**, incluida en la app y cargada solo en Construir; con movimiento reducido, sin temblor ni física. Primera librería en la app publicada | 0.15.0 (secciones 3.5 y 7) |
| Construir: se guarda una sola construcción Libre (`pt-game:build`, con versión); «Tabla del n» no se guarda ni la toca. Sin sonido en la primera versión. Si la bandeja no cabe: fichas de 40 px y, si aun así no cabe, solo la bandeja se desplaza. Ruta `#build` | 0.15.0, supuestos confirmados (sección 3.5) |
| Descartado en Construir: sacudir el teléfono para tirar fichas | 0.15.0 (sección 3.5) |
| Construir, Tabla del n: n se elige con los números del 1 al 10 en el lugar de la bandeja (no con el encabezado de la fila ni con − / +); la bandeja muestra solo sus 10 pilas; al elegir «Tabla del…» no aparece ninguna fila hasta elegir n | 0.15.6 (sección 3.5) |
| Construir: la ficha quitada con un toque vuela directo a su pila, sin caer (la caída queda para Comprobar y Desarmar). En Tabla del n, el trazo recorre toda la fila solo cuando Comprobar la encuentra completa y sin errores, nunca al poner la última ficha | 0.15.7 (sección 3.5) |
| Nombre de la app: «Mi laboratorio de la tabla pitagórica» («My multiplication table lab»): título de la pestaña, del enlace compartido y del manifiesto. El nombre corto bajo el icono sigue siendo «Tabla», y el título impreso, «Tabla pitagórica de ___» | 0.15.8 |
| Vista previa al compartir: etiquetas Open Graph en `index.html` con direcciones absolutas; imagen de 1200 × 630 (`public/og.png`, fuente `assets/og.svg`), la tabla con la fila 7 y la columna 6 cruzándose en el 42 (desde la 0.16, la ilustración de la portada antes del acertijo), sin texto, centrada para aguantar un recorte cuadrado; no se precarga. Siempre en español (los lectores no ejecutan JavaScript) y la misma para todos los enlaces: la ruta tras `#` no llega al servidor, así que nunca revela una pregunta. Descripción común con el manifiesto | 0.15.8 |
| Portada: una sola vez, en la primera visita a la dirección sin ruta; nunca con ruta ni en la app instalada; ilustración, título, una frase y «Entrar»; se recuerda en las preferencias. «Acerca de» (botón redondo «i» del menú, entre Compartir y Ajustes) la vuelve a abrir con «Volver». Acertijo: el 28 del niño que duda va a su hueco, el niño sonríe y aparece la dedicatoria; el 24 y el 32 no hacen nada | 0.16.0 (sección 2.1) |

### Propuestas (a la espera de confirmación)

| Propuesta | Sección |
|---|---|
| Medios para presentar la app: videos cortos, capturas, QR. *(El README corto ya está en el repositorio, la vista previa al compartir llegó en la 0.15.8 y la portada en la 0.16, que reemplaza la página de presentación aparte.)* | — |
| Revisar Intercambiar según el modelo de curiosidad (la segunda suma tapada hasta revelarla), después de la prueba en familia | 4, 4.1 |
| Los patrones candidatos (espejo, tabla del 9, del 5 y del 10, ciclos de la última cifra, impares, vecinos del cuadrado, saltos entre cuadrados, números que no están) se prueban primero pintando, guiados por el adulto. Pasan a ser modalidad solo si despiertan preguntas y el pincel no alcanza | 4.5, 6.1 |
| Reconsiderar el espejo, ahora como forma de toda la tabla (la diagonal), no como resultado; quizá como espejo diagonal en Pintar | 4.5 |
| «De la curiosidad al pincel»: ver el patrón y después reproducirlo pintando | 6 |
| Intercambiar pasa a Entender si el niño lo usa como estrategia para obtener un resultado (8 × 3 a partir de 3 × 8) | 1, 4.1 |
| Comparar: Atenuar primero; Contraer después, si hace falta | 4.4 |

### Pendientes

| Pregunta | Afecta a |
|---|---|
| Posición vertical del tablero en pantallas altas (arriba, centrado o abajo, al alcance del pulgar) | 2.1 |

### Historial

- **0.16.0, portada (20/12/2026):** la app tiene que poder compartirse y llamar la atención de un niño sin dejar de abrir en la tabla. Se separan dos momentos: el primer contacto (portada, una vez) y el uso diario (la tabla, siempre). Se descarta una página de presentación aparte (duplica la entrada y complica compartir e instalar), poner la ilustración en Ajustes (queda escondida) o como cabecera del menú (distrae cada vez). La ilustración nace en Recraft (estilo de monigotes de una línea, ropa sobre el cuerpo, tabla de frente y sin sombra) tras descartar dibujos hechos en código, sin personalidad; la tabla se redibuja de 1 a 10 con productos correctos y huecos. Después de verla, se pidió conservarla: «Acerca de» en el menú, con «Volver». El acertijo esconde una dedicatoria personal; al resolverlo, la ficha sale de la mano del niño y él sonríe. El nombre en la dedicatoria se revisará más adelante (el repositorio es público).
- **0.15.9, confirmar «Desarmar» (19/12/2026):** la confirmación ocupaba el lugar de «Comprobar» y se sentía como si ese botón se transformara. Ahora se divide el lugar de «Desarmar» y «Comprobar» queda atenuado. Se descarta un diálogo (tapa la tabla y es más pesado que la acción) y cambiar el texto a «Confirmar» (no dice qué va a pasar). Al probar sin pausa, un doble toque desarmaba: se agregan 400 ms. En el teléfono en horizontal, con la barra de Chrome visible, la página se desplazaba unos píxeles: el piso de alto de la bandeja (120 px) pasa a una fila de fichas, y los números de «Tabla del…» usan la separación de la bandeja.
- **0.15.8, vista previa al compartir (19/12/2026):** se comparan dos imágenes (el icono o la tabla con las guías) en una simulación de WhatsApp y se elige la tabla, porque dice qué es la app antes de abrirla. La app pasa a llamarse «Mi laboratorio de la tabla pitagórica»: «laboratorio» dice que es para explorar, no para repetir.
- **0.15.7, cerrar la tabla del n (19/12/2026):** el trazo de colocar se repite en toda la fila cuando «Comprobar» la encuentra completa y sin errores; la ficha quitada con un toque vuela a su pila en lugar de desaparecer. Se descarta usar la caída al quitar una ficha y repasar la fila al poner la última.
- **Revisión del documento (19/12/2026):** se pone al día la cabecera (borrador 0.15), se quita «Diagonal» repetida en la tabla de secciones, la regla del panel inferior nombra todas las modalidades, la arquitectura nombra las funciones puras reales (incluida `src/build.ts`) y la sección 8 suma las comprobaciones de Construir. Se agrega un README corto al repositorio (parte de la propuesta de presentación, sección 9).
- **0.15.1 a 0.15.5, Construir paso a paso (19/12/2026):** lógica pura, estado y guardado de la construcción Libre (0.15.1); panel, bandeja con pilas y siluetas, colocar por toque y teclado, y ruta `#build` (0.15.2; la píldora pasa a la 0.15.6 y la bandeja usa 8 columnas en horizontal); arrastre con imán y, en una bandeja que se desplaza, apoyar el dedo para levantar la ficha (0.15.3); trazo de dos colores por los bordes de la casilla al colocar (0.15.4); Comprobar y Desarmar con física, con Matter.js cargada solo en Construir (0.15.5).
- **0.15.6, Tabla del n (19/12/2026):** se acuerda cómo elegir n (los números del 1 al 10 donde va la bandeja), que la bandeja muestre solo las 10 pilas de la fila y que no aparezca ninguna fila hasta elegir.
- **0.15.0, Construir (19/12/2026):** la idea de las fichas Montessori (sección 6) pasa a ser la modalidad Construir, en Entender (sección 3.5), con el plan de entregas 0.15.1 a 0.15.6 (después se sumó la 0.15.7). Se confirman los supuestos: solo se guarda Libre, el trazo recorre la casilla, la bandeja se desplaza si no cabe con fichas de 40 px, y sin sonido. Matter.js es la primera librería de la app publicada.
- **0.14.4, Diagonal como Cuadrados (19/12/2026; observación 10):** la L de cada paso crece y se va con la misma transición que la pestaña Cuadrados de Suma; se quita el recuadro de otro color.
- **Revisión de pendientes (19/12/2026):** pasan a acordadas tres propuestas que ya se cumplían: la tabla neutra fuera del Taller, la tabla completa sin zoom y quitar «Pares e impares» de Múltiplos. Se quitan del documento dos restos desactualizados: la ubicación de «Otra al azar» (ya acordada en Tapar) y el dibujo del Taller como pendiente en la arquitectura (resuelto en la 0.8).
- **0.14.3, la tabla como protagonista (19/12/2026; observación 9):** los botones de Pintar vuelven a 44 px en horizontal; el espacio libre sobre el panel se acepta. Probada y aprobada el 19/12/2026.
- **0.14.2, ajustes tras revisar la 0.14.1 (19/12/2026; observación 8):** la línea de la diagonal se corta alrededor del número; la animación de la L pasa de 900 a 650 ms; en horizontal, las muestras y los botones de Pintar crecen con el ancho de la columna.
- **0.14.1, Diagonal con un toque (19/12/2026; observación 7):** se vuelve a un toque por paso; la L del paso aparece hueca y se rellena al crecer, y se vacía y desvanece al achicar, como animación en CSS.
- **0.14, ajustes tras revisar la 0.13 (19/12/2026; observación 6):** Intercambiar pone las dos operaciones una sobre la otra, con su marca y los «=» alineados; «Imprimir para doblar» cambia «Varias parejas» por «Toda la fila»; en Diagonal cada paso lleva dos toques, al crecer y al achicar, y el 10 × 10 se completa; el panel de Pintar se agrupa por función y es el mismo en vertical y en horizontal, con «Deshacer» aparte de Nueva, Mis tablas e Imprimir.
- **0.13, ajustes tras usarla en horizontal (19/12/2026):** resultado grande y centrado entre el encabezado y el panel, y paneles con las dos esquinas redondeadas; Intercambiar dice «4 × 7 = 28 · 7 × 4 = 28» y conserva las sumas; la diagonal pasa a ser discontinua (se prefirió a cambiarla a azul); la hoja para doblar marca las dos gemelas y ofrece «Varias parejas» con figuras; Diagonal crece y se achica con − / +; Pintar suma «Nueva», que se deshace con «Deshacer», y en horizontal el Espejo abre la fila de acciones.
- **Cierre de 0.11, 0.12 y 0.12.1 (16/12/2026):** Diagonal, Rutas y Compartir quedan validadas tras probarlas, incluido Compartir como botón redondo con icono. «Otra al azar» se queda en Tapar.
- **0.12.1, compartir:** botón «Compartir» en el menú; tras probarlo, Compartir y Ajustes pasan a ser dos botones redondos con icono en una fila centrada, para no confundirse con las modalidades. Abre la hoja de compartir del sistema o copia el enlace con el aviso «Enlace copiado». Solo viajan el título y el enlace. Los avisos breves se muestran por encima del panel abierto y centrados en su columna, para no tapar sus botones ni la tabla.
- **0.12, rutas:** la modalidad y la operación viajan en la dirección con almohadilla (`#sum/7x6`). Refrescar las conserva, un enlace las abre, «atrás» vuelve a la modalidad anterior y una ruta inválida abre la Tabla. Un enlace nunca revela una respuesta. La app instalada sigue abriendo en la Tabla. Motivo: mostrar la app a más gente y recibir opiniones; se proponen «Compartir» (0.12.1) y una página de presentación aparte.
- **0.11, Diagonal:** segunda curiosidad con el modelo. «Mostrar» llena con cuadrados desde 1 × 1 hasta la casilla y revela la diagonal (ajuste tras probarla); «Crecer» agrega la L (16 + 9 = 25), hasta 10 × 10; fuera de la diagonal se ve un rectángulo. Gemelas y Diagonal comparten el panel y el estado `shown`. Se aplazan Dobles y Mismo resultado (este último, replanteado como «Rectángulos de 24»).
- **0.10.1, imprimir para doblar:** en Gemelas, después de «Mostrar», un botón imprime una hoja con la tabla grande, la casilla de la pregunta marcada con un círculo y la línea de doblez sobre la diagonal, desde la esquina del papel. Se dobla la hoja entera y se mira a contraluz.
- **0.10, Gemelas:** primera curiosidad con el modelo. Pregunta con un producto que aparece dos veces, búsqueda con anillos punteados, «Mostrar» con la gemela y la diagonal, y después cualquier casilla muestra su gemela al instante; «Otra pregunta». Las guías se guardan en esta modalidad.
- **0.8.3, modelo de curiosidad:** una curiosidad no muestra el patrón ya marcado, sino que lo hace descubrir con guía: pregunta, buscar, comprobar, otra pregunta y pintarlo (sección 4). Se propone revisar Intercambiar con este modelo después de la prueba en familia.
- **Borrador 0.8.3, patrones y guía de observación:** nueve patrones candidatos a curiosidades, con lo que se descubre y si se puede hacer con el pincel (sección 4.5). Se explica «la tabla es un espejo» y se reconsidera el espejo descartado en el borrador 0.5. Se agregan actividades de pintar guiadas (sección 6.1), la idea «De la curiosidad al pincel» (sección 6) y la guía de observación para la 0.9 (sección 6.2). Queda abierto si Intercambiar pasa a Entender.
- **0.8.2, respuestas del padre e Intercambiar:** la escuela lee «7 × 6» como «7 grupos de 6», pero el niño ve la suma recorriendo la fila, así que se confirma; se adapta a distintas estrategias; las casillas le van bien (más espacio sí, scroll no). Intercambiar se alinea con la Suma: la fila y la columna llegan al mismo cruce, sin reflejo, con títulos «… sumado … veces». Imprimir (0.8.1) queda aprobado. Las preguntas al niño en §4.4 y §6.1 dejan el voseo.
- **0.8.1, revisión tras probarla:** de 1 a 4 copias de un cuarto de hoja con líneas de corte, y se quita la tabla grande (la 0.8.2 queda absorbida); vista previa a todo el ancho y «Imprimir» fijo al pie; panel de Pintar con tres iconos sin texto debajo de la paleta; paneles centrados en vertical; los diálogos ya no pasan del borde inferior en pantallas bajas.
- **0.8.1, Imprimir:** botón en el panel de Pintar («Deshacer» pasa a ser solo la flecha); diálogo con nombre opcional, vista previa a escala de la hoja real y nota sobre «Gráficos de fondo»; hoja carta con el título y la tabla centrados, siempre en claro y con los colores forzados; el nombre se recuerda al imprimir.
- **0.8, espejo:** interruptor «Espejo» debajo de la goma; refleja lo pintado entre las columnas 5 y 6, en los dos sentidos; activo, el botón se rellena y la tabla muestra el eje discontinuo; empieza apagado y no se guarda.
- **0.8, ajustes tras probarla en el teléfono:** colores en dos filas de cuatro con la goma al lado (sin desplazamiento horizontal); paneles de todas las modalidades pegados al borde inferior; morado distinto del azul; la franja queda vacía en Pintar; la goma, redonda, cierra la primera fila de colores; Duplicar y Eliminar juntos arriba a la derecha, sin fondo; Eliminar confirma en el mismo lugar, sin segundo diálogo.
- **Borrador 0.8, Taller:** una sola modalidad (Pintar) con «Mis tablas» e «Imprimir» en su panel; paleta de 8 colores y goma; la esquina pinta toda la tabla; «Deshacer»; encabezados neutros; sin «Borrar todo»; las obras se guardan en el dispositivo y se abre la última; galería con miniaturas, duplicar y eliminar; imprimir como recurso, con título, vista previa, tamaño carta y 1 o 4 por hoja; se descarta «Imprimir en blanco»; entregas 0.8, 0.8.1 y 0.8.2.
- **0.7.2, Tapar:** «Otra al azar»: las asas se deslizan de forma irregular y frenan en una pregunta tapada; sin puntaje ni rondas; se puede dejar en cualquier momento.
- **0.7.1, Tapar:** el resultado revelado aparece donde estaba «Revelar», con la indicación debajo (observación 3); una pulsación larga sobre «Revelar», «−» o «+» cuenta como toque, y los botones no seleccionan su texto.
- **0.7, revisión de Suma:** Suma se queda con dos pestañas; Saltos se descarta (Cuadrados ya lo explica, y la recta no cabe en la tabla); «Contar de n en n» queda resuelta por la pestaña Números; se descarta sumar con el total tapado.
- **0.7, píldora arrastrable:** convención para toda píldora: se desliza y se arrastra con el dedo hasta la opción más cercana, con toque y flechas como alternativas.
- **0.7, transición de pestañas:** píldora que se desliza, cuadrados que crecen y fundidos breves; nada con movimiento reducido.
- **0.7, Suma con pestañas:** Grupos pasa a ser la pestaña Cuadrados de Suma; el rectángulo crece columna a columna sobre la tabla, con cuadrados llenos en vez de números y el subtotal en la fila recorrida.
- **0.6, suma por la fila (propuesta, aplicada):** la Suma recorre la fila, como se recita la tabla; título «3 sumado 4 veces»; «+» es «Sumar otro 3»; el título va dentro de la tarjeta, sobre la suma; sin borde discontinuo en la última casilla. Intercambiar queda pendiente de alinearse.
- **0.6, rutas:** diseño de rutas con almohadilla acordado y aplazado (sección 2.4).
- **0.6, ajustes tras probarla:** un solo botón (menú, a la derecha) y el nombre de la modalidad a la izquierda; ajustes dentro del menú con engranaje; diálogos con «×» y esquinas de 8 px; el menú sin título visible; sin ✓ en la modalidad actual.
- **0.6 (entrega 0.6 del código):** menú en tres secciones, con el Taller visible como «Próximamente»; Intercambiar como curiosidad (dos columnas, dos sumas); la tarjeta de Suma queda sin intercambio; Tapar confirmado en Entender.
- **Borrador 0.5:** la inquietud original como criterio; tres secciones (Entender, Curiosidades, Taller); Intercambiar pasa a Curiosidades; se detiene Patrones; Espejo descartado; Taller con pintar e imprimir; plan reordenado; documento reorganizado por secciones.
- **0.5 (entrega 0.5 del código):** modalidad Tapar; ninguna modalidad tiene «Cerrar».
- **0.4 (entrega 0.4 del código):** menú con Tabla y Suma, ajustes con idioma.
- **0.4:** principio «la pantalla principal es solo la tabla»; menú adelantado; ajustes con engranaje; plan reordenado.
- **0.3 (entrega 0.3 del código):** «Ver como suma» y su dirección.
- **0.3 (entrega 0.2 del código):** PWA sin conexión, política de actualización y publicación en GitHub Pages.
- **0.3:** observaciones de uso real; regla y guía como instrumento base; propuestas de simplificación; plan reordenado; arquitectura; registro de decisiones; código en inglés, interfaz bilingüe y tema claro/oscuro.
- **0.2:** borrador inicial.
