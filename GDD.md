# Tabla pitagórica · Laboratorio de multiplicación

Documento de diseño (GDD) · Borrador 0.4 · 15 de diciembre de 2026 · Nombre provisional  
PWA para teléfonos y tabletas · Español e inglés · Tema claro y oscuro · Uso individual o acompañado

> **Cómo leer este documento.** Es un documento vivo. Las decisiones tienen tres estados: **acordada** (confirmada), **propuesta** (recomendada, a la espera de confirmación) y **pendiente** (abierta). Cada estado se indica en el lugar donde aplica y se resume en la sección 8. La evidencia de uso real (sección 1.1) tiene prioridad sobre las suposiciones del resto del documento.

## 1. Experiencia que queremos crear

Un niño busca cuánto es 4 × 6. Desliza una guía hasta el 4 y otra hasta el 6. En el cruce lee 24. Al elegir **Ver como suma** en el menú, recorre 6, 12, 18 y 24. Después intercambia los factores y llega al mismo número en seis pasos de cuatro. Puede repetirlo, cambiar un factor o dejar el tablero preparado para que otra persona le haga una pregunta.

La experiencia central consiste en **elegir, anticipar, comprobar y explicar**. El niño decide cuándo detenerse. Una consulta de cinco segundos es tan válida como una sesión completa de exploración.

### Compromisos del producto

- Cero anuncios, rastreadores, cuentas, compras dentro de la sesión o notificaciones.
- Una vez preparada la aplicación, todas las actividades funcionan sin internet.
- Abrir directamente la tabla. Sin tutorial obligatorio, música de fondo, animaciones automáticas, puntos, rachas o cronómetro.
- **La pantalla principal es la tabla con las guías, y nada más.** Es lo que se usa la mayor parte del tiempo. Toda función para explorar (la suma, tapar, los patrones…) es una modalidad opcional que se elige en el menú. La app siempre abre en la tabla, sin ninguna modalidad activa. *(Acordado, borrador 0.4.)*
- El adulto puede preparar una actividad y pasar el dispositivo al niño sin cambiar de perfil.
- La aplicación nunca exige responder una pregunta para seguir explorando.

### 1.1 Observaciones de uso real

**Observación 1 · Tabla de papel, niño de primaria.** Se le pidió 7 × 6. Explicó su método: apoya el dedo en la fila del 7 (el primer número que se le dice) y **cuenta casillas** a lo largo de la fila hasta llegar a la sexta. Dijo explícitamente que cuenta casillas: no suma en el camino ni se fija en los números que va pasando. Cuando tiene una regla o un lápiz, lo apoya sobre la fila y lo desliza hasta el otro número. Es el mismo método, con más seguridad que el dedo en un extremo. Sin regla, usa el dedo porque es lo que tiene a mano.

Conclusiones para el diseño:

- Trabaja en **dos pasos**, no con dos guías simultáneas: primero fija una fila y luego recorre esa fila.
- Lo que aporta la regla es **no perder la fila**. La guía horizontal tiene que ser estable y bien visible.
- Elige el segundo factor **contando casillas**. Una guía que avanza casilla por casilla le ayuda a contar. No hace falta mostrarle valores intermedios.
- Se desplaza **a lo largo de la fila**, no por el borde superior. La guía vertical tiene que poder arrastrarse desde cualquier punto de la banda.

Pendiente de observar:

- Con 6 × 7, ¿fija la fila 6 y cuenta 7? ¿Reconoce que da lo mismo que 7 × 6?
- ¿Sabe que los encabezados de arriba también indican la columna? ¿Puede encontrar el resultado sin contar?
- ¿Cómo lee «7 × 6» su escuela: «7 grupos de 6» o «6 repetido 7 veces»?
- Tamaño de las casillas. En las pruebas del adulto se sentían «un poco pequeñas, pero usables», y la suma y el resultado se veían casi el doble de grandes que los números de la tabla. Tras probar la 0.3 se ajustó: márgenes laterales más finos y margen de las asas más estrecho (casillas de unos 31 px en un teléfono de 360 px), números de las casillas de unos 15 px, y suma y resultado de unos 21 px (alrededor de 1.4 veces). Falta la prueba con el niño.

## 2. El tablero

La primera versión usa factores del 1 al 10. El tamaño queda como constante para poder probar más adelante 0–10 o 1–12. El primer factor es la fila y el segundo es la columna, que coincide con el orden que usa el niño (sección 1.1). La fila indica cuántos grupos hay y la columna indica cuántos elementos contiene cada grupo. Esta convención se mantiene en las explicaciones, los recorridos y las etiquetas de accesibilidad. *(Pendiente: confirmar que la lectura «grupos de» coincide con la de la escuela.)*

### 2.1 Pantalla principal

La aplicación abre directamente en la tabla clásica. El niño puede empezar tocando un número. La pantalla tiene tres elementos.

1. **Menú y ajustes.** Un botón con icono y texto abre las modalidades. Su etiqueta incluye la modalidad actual, por ejemplo «Menú · Suma». Un botón con un engranaje abre los ajustes (por ahora, el idioma). Los dos van en la franja de arriba, sin quitarle espacio a la tabla.
2. **Tabla con guías.** Ocupa la mayor parte de la pantalla. Los encabezados se distinguen por forma y contraste. Las guías (sección 3.1) forman parte del tablero, y un marco señala la casilla seleccionada incluso sin color.
3. **Resultado.** Fuera del área que cubre el dedo (en vertical, arriba de la tabla), una franja muestra «Tocá una casilla para empezar». Con una sola guía colocada muestra solo esa fila o columna («Fila del 7»). Con las dos guías muestra «4 × 6 = 24».

No hay barra permanente de herramientas. El mismo tablero sirve para el niño y el adulto. **En la primera versión la tabla siempre cabe entera en la pantalla, sin zoom ni desplazamiento.** Ampliar o desplazar sin perder los encabezados se evaluará solo si las pruebas en teléfono muestran que las casillas son demasiado pequeñas. *(Propuesta: el zoom choca con los gestos del navegador y con el arrastre de las guías.)*

El menú llega en la entrega 0.4, con dos modalidades: Tabla y Suma.

### 2.2 Un menú visual para descubrir modalidades

Al abrir el menú aparece una galería de miniaturas del propio tablero. Todas ilustran la misma operación para que se entienda qué cambia. La modalidad activa lleva una marca. «Clásica» siempre aparece primero. Solo se muestran las opciones ya disponibles.

| Modalidad | Miniatura para 4 × 6 | Invitación al niño |
|---|---|---|
| Clásica | Casilla 24 enmarcada | Tocá un resultado |
| Reglas | Dos bandas que se cruzan en 24 | Deslizá las reglas |
| Comparar | Columnas 2, 4 y 6 juntas | Elegí las tablas que querés ver |
| Patrones | Varias casillas con 24 marcadas | Buscá números que se repiten |
| Fichas | Una ficha 24 junto a un hueco | Completá el tablero |
| Áreas | Rectángulo de cuatro filas y seis columnas | Contá los puntos |
| Dedos | Dos recorridos hasta el cruce | Seguí los caminos |

La primera prueba incluye las cuatro primeras modalidades. Las demás se incorporarán si aportan una forma distinta de investigar. Los colores son una opción de vista dentro del menú. No necesitan otra modalidad.

**Propuestas 0.3 sobre el menú:**

- **Fusionar Clásica y Reglas.** Tocar una casilla ya coloca las dos guías. Arrastrar una guía es solo otra forma de mover la misma selección, y la observación de la sección 1.1 muestra que las guías son el uso natural, no una modalidad aparte. El tablero base sería «Tabla con guías» y se simplifican las reglas de la sección 2.4.
- **Descartar Dedos.** Es redundante con las guías.
- **Miniaturas SVG fijas** que ilustren 4 × 6, en lugar de miniaturas generadas en vivo a partir del tablero.
- **Sin color decorativo.** La tabla es neutra por defecto y el color aparece solo cuando significa algo (patrones, selección).

*Acordado (borrador 0.4), tras probar la 0.3:* cada iteración agregaba algo visible a la pantalla principal, y la app se iba llenando de funciones sin que nadie lo decidiera. Por eso el menú se adelanta a la 0.4 y fija estas reglas:

1. **Una modalidad a la vez.** Al elegirla, la pantalla muestra solo lo que esa modalidad necesita.
2. **Cada vez que se abre, la app empieza en Tabla.** No recuerda la última modalidad. El idioma sí se recuerda, porque es una preferencia y no un modo de uso.
3. **Cada función nueva entra como modalidad del menú**, no como un botón más en la pantalla principal. Si no encaja como modalidad, se discute antes de hacerla.
4. **En la pantalla principal solo se agregan el botón del menú y el engranaje de ajustes.**
5. **Los ajustes** (engranaje) van aparte de las modalidades. En la 0.4 solo contienen el idioma, que reemplaza a `?lang=` y al botón de idioma que estaba pendiente.
6. **Primera versión del menú:** una lista con un icono y un nombre por modalidad. Las miniaturas de la tabla se considerarán cuando haya más modalidades.
7. Al cambiar de modalidad se conserva la operación seleccionada (sección 2.4).

Elegir una miniatura cierra el menú y activa una sola modalidad. Al volver a abrirlo, una sección plegable «Ajustes de esta vista» ofrece únicamente acciones pertinentes. En Reglas permite modificar las bandas, en Comparar permite elegir series y en Patrones permite cambiar la regla. «Restaurar tablero» queda al final del menú. Cerrar sin elegir conserva el trabajo.

### 2.3 Ver el mismo resultado de otra forma

La modalidad determina cómo se manipula el tablero. La representación determina cómo se explica el producto. Ambas elecciones son independientes.

«Ver de otra forma» despliega una tarjeta sobre el borde inferior. Muestra una representación a la vez, su nombre y controles «Anterior» y «Siguiente» para cambiar de vista. También se puede deslizar horizontalmente. La primera vez abre Suma. Al plegarla queda la operación visible.

| Representación | Ejemplo | Disponibilidad propuesta |
|---|---|---|
| Operación | 4 × 6 = 24 | Inicial |
| Suma | 6 + 6 + 6 + 6 = 24 | Inicial |
| Grupos | Cuatro grupos de seis puntos | Posterior |
| Saltos | Cuatro saltos de seis desde cero | Posterior |
| División | 24 ÷ 6 = 4 grupos | Posterior |

*Acordado (entrega 0.3):* mientras solo existan Operación y Suma, no hay carrusel. Debajo de la tabla aparece un botón directo «Ver como suma», en el mismo lugar donde se abre la tarjeta, al alcance del pulgar y sin mover la tabla. Se pasará al carrusel cuando haya tres representaciones o más. La preferencia de «última vista» se aplazará hasta que exista más de una.

*Acordado (borrador 0.4):* «Ver como suma» deja la pantalla principal y pasa a ser una modalidad del menú (Suma). Al elegirla, la tarjeta se abre debajo de la tabla con la operación seleccionada. Sin casilla seleccionada, en su lugar se lee «Tocar una casilla para verla como suma». Tocar otra casilla reinicia la suma sin salir de la modalidad. Se sale de ella desde el menú (desde la 0.5 la tarjeta no tiene «Cerrar»). El párrafo siguiente (recordar la última vista entre sesiones) queda descartado: la app siempre empieza en Tabla.

La tarjeta recuerda la última vista elegida en el dispositivo. Si queda abierta en Suma y el niño selecciona 5 × 6, verá cinco grupos de seis sin volver al menú. Si la pliega, permanece plegada hasta que decida abrirla. Al iniciar otra sesión comienza plegada y recupera la preferencia al abrirse.

### 2.4 Qué se conserva al cambiar de modalidad

- De Clásica a Reglas, 4 × 6 conserva el orden de los factores y coloca las bandas en el 4 y el 6. Al pasar a Áreas se muestra el rectángulo correspondiente.
- Al entrar en Comparar con filtros previos, se incluyen los factores seleccionados para que la operación siga visible. Si el niño los quita deliberadamente, se borra la selección incompatible.
- Una respuesta tapada sigue protegida al cambiar de vista. Se ofrece «Revelar» antes de mostrar una explicación o una pista que la descubra. Entrar en Fichas conserva las coordenadas y oculta el producto del hueco.
- «Restaurar tablero» vuelve a Clásica con todas las casillas visibles, sin selección ni filtros. Mantiene las preferencias de representación y accesibilidad.

## 3. Primera versión utilizable

El objetivo es probar si un niño puede localizar un producto, reconstruirlo mediante sumas y descubrir una relación entre dos tablas.

### 3.1 Consulta con regla y guía *(acordado, basado en la sección 1.1)*

El instrumento digitaliza el método real del niño: apoyar una regla sobre una fila y desplazarse por ella hasta el otro número.

| Elemento | Acción del niño | Respuesta del tablero |
|---|---|---|
| Regla horizontal (fila) | Toca el encabezado de una fila, o arrastra su asa hacia arriba o hacia abajo | Una banda translúcida cubre la fila completa y se queda fija hasta que el niño la mueva |
| Guía vertical (columna) | La arrastra horizontalmente desde **cualquier punto de la banda**, incluido el cruce con la regla, o toca un encabezado de columna | La banda avanza **casilla por casilla**, lo que facilita contar |
| Cruce | Suelta la guía | La casilla común queda enmarcada y la franja muestra «7 × 6 = 42» |
| Atajo | Toca una casilla | Se colocan las dos guías a la vez |

- Las guías son simétricas: también se puede fijar primero la columna y mover después la fila. No se impone un orden, aunque el orden natural del niño sea fila → columna.
- Con una sola guía se destaca la serie completa, sin inventar el segundo factor. Al mover una guía se conserva la otra.
- Durante el recorrido **no se muestran valores intermedios** (7, 14, 21…), porque el niño cuenta casillas y no los usa. Más adelante podría ofrecerse, como opción, un puente hacia contar de n en n.
- El dedo tapa el cruce mientras se arrastra. Al soltar, la casilla queda enmarcada y el resultado se lee también en la franja, lejos del dedo. Es lo primero que hay que observar en el dispositivo real.
- Teclado: las flechas mueven las guías y Tab recorre las casillas (roving tabindex).
- Estado inicial *(acordado)*: las dos asas están siempre visibles, apoyadas en el margen como una regla junto a la hoja. Mientras no se mueven no marcan ningún factor.

**Cómo se usa.** Pedí 7 × 6 y dejá que coloque la regla en la fila del 7 y cuente casillas con la guía. Más adelante: fijá la columna del 6 y bajá la regla una fila cada vez. Antes de moverla, preguntá «¿Cuánto creés que va a aparecer ahora?».

### 3.2 Ver la suma

> Multiplicar nos ayuda a sumar más rápido cuando repetimos la misma cantidad.

Al seleccionar 4 × 6, el tablero muestra 24 inmediatamente. «Ver como suma» abre una tarjeta que **empieza en cero grupos**, para que el niño construya la suma. Cada toque en **«+»** agrega un grupo y marca la siguiente casilla de la columna 6 (fondo más intenso, número en negrita y un punto; la última casilla agregada lleva además un borde discontinuo). Las guías no se mueven: la operación elegida sigue a la vista.

*Acordado (entrega 0.3):* los controles se reducen a **«+», «−», «Intercambiar» y «Cerrar»**. Empezar en cero cumple la función de «Paso a paso», y bajar con «−» hasta cero cumple la de «Reiniciar».

*Ajuste tras probar la 0.3:* la tarjeta es compacta para que la tabla no pierda protagonismo. Su título («4 grupos de 6») aparece bajo la franja de resultado, «Intercambiar» y «Cerrar» comparten una fila (desde la 0.5, solo «Intercambiar»), y debajo van la suma y los botones «−» y «+». Los botones conservan su tamaño táctil (52 px «−» y «+», al menos 44 px los demás). En un teléfono de 360 × 686 px (navegador con barra de dirección) la tabla mantiene su ancho completo con sumas cortas y baja a unos 320 px con las más largas tras intercambiar.

| Paso | Suma construida | Total | Casilla |
|---|---|---:|---|
| 0 | Ningún grupo | 0 | Ninguna |
| 1 | 6 | 6 | 1 × 6 |
| 2 | 6 + 6 | 12 | 2 × 6 |
| 3 | 6 + 6 + 6 | 18 | 3 × 6 |
| 4 | 6 + 6 + 6 + 6 | 24 | 4 × 6 |

- «−» retira un grupo, hasta llegar a cero.
- «Intercambiar: 6 × 4» selecciona 6 × 4 y muestra **las dos sumas completas**, una sobre la otra: la anterior (`6 + 6 + 6 + 6 = 24`) más tenue, como referencia, y la actual (`4 + 4 + 4 + 4 + 4 + 4 = 24`) destacada. En la tabla se marca el recorrido de la operación actual. Volver a intercambiar regresa a la original, también completa. «−» sigue funcionando sobre la suma actual. Con factores iguales (5 × 5) el botón está desactivado.
- *Por qué (ajuste tras probar la 0.3):* intercambiar no plantea una pregunta nueva, sino «¿por qué da lo mismo?». Para responderla hay que comparar las dos sumas a la vez. En la primera versión, intercambiar volvía a cero y borraba la suma anterior. Mover una guía sí es una pregunta nueva: la suma vuelve a cero y la comparación desaparece.
- Si cambia un factor, se reinicia la explicación para la nueva operación. Cerrar el panel conserva la selección.
- Para 1 × 6 se muestra un solo grupo de seis. Las expresiones largas se distribuyen en varias líneas sin reducir la letra.
- Si la comparación quitó filas necesarias para el recorrido, la explicación muestra los pasos en una lista independiente. Nunca se presenta un salto de dos filas como una sola suma.
- *Acordado (entrega 0.3):* dirección del recorrido. La suma sigue la convención «fila = grupos»: 7 × 6 baja por la **columna** 6 (6, 12… 42). El recorrido del niño por la **fila** 7 corresponde a 6 × 7, y aparece con «Intercambiar». Así se ven los dos caminos y se comprueba que llegan al mismo número. Hay que confirmarlo al probarlo con el niño y con la lectura de su escuela.

### 3.3 Comparar filas y columnas

Desde «Comparar» se elige el eje y se marcan los factores que se desean conservar. La selección se realiza en un panel independiente para evitar confundirla con el movimiento de una guía.

| Acción | Resultado |
|---|---|
| Atenuar | Conserva la cuadrícula y reduce el contraste de las series restantes |
| Contraer | Junta las series elegidas y conserva sus encabezados originales |
| Tapar resultados | Mantiene las casillas y sustituye sus productos por signos de interrogación |
| Mostrar todo | Recupera los dos ejes completos y destapa los productos |

*Propuestas 0.3:*

- **«Tapar y revelar» como herramienta independiente.** Predecir y comprobar es el núcleo del ciclo y tiene sentido en cualquier vista, no solo al comparar.
- **Empezar solo con Atenuar.** Contraer cambia la geometría y complica las guías, la suma y los patrones. Se añadirá si en el teléfono hace falta espacio.

Debe quedar al menos una fila y una columna. Si desaparece el factor seleccionado, se borra la selección. Al contraer, los productos se calculan con los encabezados reales. La tercera columna de la selección 2, 4, 8 sigue siendo la del 8.

**Caso de prueba pedagógico.** Conservá las columnas 2, 4 y 8. Tapá los resultados del 8. En la fila 7 se verá lo siguiente.

| × | 2 | 4 | 8 |
|---|---:|---:|---:|
| 6 | 12 | 24 | ? |
| 7 | 14 | 28 | ? |
| 8 | 16 | 32 | ? |

Preguntá «Si ya sabés que siete grupos de cuatro dan 28, ¿cómo podés averiguar cuánto dan siete grupos de ocho?». El niño toca el signo de interrogación y elige «Revelar» para comprobar su predicción.

*Acordado (entrega 0.5): modalidad Tapar.* Es una modalidad del menú («Tapar: pensar el resultado antes de verlo»), independiente de Comparar. Solo se tapa **el cruce de las guías**: la casilla muestra «?», la franja «7 × 8 = ?» y el lector de pantalla «7 grupos de 8: tapado». Todas las demás casillas siguen visibles como pistas (7 × 7 = 49, entonces 7 × 8 es 7 más). Debajo de la tabla aparece «Revelar»; al revelar se lee «Mover una guía para otra pregunta». Mover una guía plantea una pregunta nueva, otra vez tapada. No se recuerda qué casillas se revelaron. *Ajuste tras probar la 0.5:* el panel no tiene «Cerrar»; resultaba extraño junto a «Revelar». Se sale de la modalidad desde el menú. Por coherencia, la tarjeta de la suma tampoco lo tiene: ninguna modalidad se cierra desde su panel. El reflejo (8 × 7) queda visible: descubrir que el intercambio da la respuesta es aprender la conmutatividad. Se descartaron, por ahora, tapar toda la tabla y que el adulto elija qué casillas tapar. La combinación con Suma (sumar con el total tapado) se decidirá después de las pruebas.

**Regla de ocultación.** Hasta revelar la casilla, el producto permanece oculto en la cabecera, las etiquetas accesibles y las explicaciones. Se suspenden los patrones que podrían revelar la respuesta mediante el color. La tabla permite consultar otras casillas como pistas.

### 3.4 Modo de visualización de patrones

Un patrón aplica una regla a las casillas visibles. La leyenda describe la regla y permite quitarla con un toque. Se puede alternar entre números con marcas y solo marcas. Cada color tiene una forma o trama equivalente.

| Patrón inicial | Regla | Pregunta para explorar |
|---|---|---|
| Espejo | Marca (a, b) y (b, a) | ¿Qué cambia cuando intercambiás los factores? |
| Pares e impares | Distingue productos divisibles entre 2 y productos impares | ¿En qué filas aparecen números impares? |
| Mismo resultado | Marca todos los productos iguales al elegido | ¿De cuántas maneras aparece el 24? |
| Múltiplos | Marca los productos divisibles entre un número elegido del 2 al 10 | ¿Por qué aparece el 12 en una fila y una columna que no son del 6? |

*Propuesta 0.3:* «Pares e impares» es redundante con «Múltiplos de 2», porque los impares son exactamente las casillas sin marcar. Se propone quitarlo como patrón propio y usar su pregunta como sugerencia dentro de Múltiplos.

En una tabla completa del 1 al 10, el 24 aparece en cuatro casillas y representa dos parejas de factores si se ignora el orden. En una vista contraída se informa de las coincidencias visibles. Si el reflejo queda fuera de la vista, se ofrece «Mostrar ambos».

La primera versión permite un patrón a la vez. El usuario puede elegir una tabla neutra, filas alternadas o columnas alternadas. Al activar un patrón se pausa el color decorativo y se recupera al salir.

## 4. Instrumentos para incorporar después de la primera prueba

Cada instrumento incluye una ayuda opcional con una breve demostración y una pregunta. Las adaptaciones se inspiran en materiales físicos sin exigir que el niño conozca su funcionamiento previo.

| Instrumento | Interacción propuesta | Qué conviene observar |
|---|---|---|
| Fichas inspiradas en Montessori | Retirar productos y reconstruir la tabla | Si reconoce posiciones equivalentes |
| Escuadra | Delimitar un rectángulo de puntos desde la esquina superior izquierda | Si relaciona 4 × 6 con 24 unidades de área |
| Seguimiento con dos dedos | Recorrer ambos ejes hasta reunir los dedos | Si aporta algo frente a las guías independientes |
| Ventanas reversibles | Tocar una tapa para descubrir el producto y volver a cerrarla | Si aporta algo frente a «Tapar resultados» |
| Lápices de colores | Marcar libremente series o casillas y borrar marcas | Si el niño inventa y explica sus propios patrones |

### Fichas extraíbles

El adulto elige qué casillas vaciar. Cada producto retirado genera una ficha en la bandeja. El niño arrastra una ficha o la toca y después toca su destino. Puede devolverla a la bandeja y deshacer el último movimiento.

Una ficha de 24 sirve en cualquier hueco cuyo producto sea 24. Si hay cuatro huecos de ese valor, habrá cuatro fichas intercambiables. La validación se hace por valor. Se ofrecen comprobación voluntaria, corrección inmediata y colocación libre. La primera prueba usará entre tres y diez huecos para evaluar el espacio disponible en teléfono.

### Ampliaciones del laboratorio

- **Grupos de puntos.** Mostrar cuatro filas de seis puntos y girar el conjunto al intercambiar factores. Con movimiento reducido se cambia de disposición sin animación.
- **Recta numérica.** Mostrar cuatro saltos de seis desde el cero. Añadir reproducción y pausa al recorrido manual.
- **Diagonal y cuadrados perfectos.** Separar «factores iguales» de «producto cuadrado perfecto». El 16 de 2 × 8 es cuadrado perfecto y está fuera de la diagonal.
- **Última cifra, frecuencia y magnitud.** Añadirlos de uno en uno si ayudan a plantear preguntas comprensibles para niños.
- **División exacta.** Partir de 24 elementos y preguntar cuántos grupos de seis se pueden formar.

## 5. Actividades breves para hacer juntos

| Preparación | Pregunta | Idea que se busca descubrir |
|---|---|---|
| Dejar 2, 4 y 8 | ¿Cómo obtenés cada columna a partir de la anterior? | Dobles sucesivos |
| Dejar 2, 5 y 7 | ¿Qué pasa si sumás los dos primeros resultados de cada fila? | Descomposición del 7 |
| Dejar 1, 9 y 10 | ¿Qué le quitarías a la tabla del 10 para obtener la del 9? | Compensación |
| Seleccionar 3 × 8 y activar Espejo | ¿Cuál de los dos recorridos requiere menos sumas? | Conmutatividad |
| Buscar múltiplos de 6 | ¿Por qué se marca 2 × 3? | Un producto puede ser múltiplo de 6 aunque ninguno de sus factores lo sea |

En una ampliación, «Preparar actividad» aplicará cada configuración con un toque. La pregunta quedará disponible para el adulto y la explicación se mostrará solo bajo petición.

## 6. Implementación incremental sugerida

Vite, TypeScript, HTML y CSS Grid para la tabla. Pointer Events para el arrastre y controles HTML para las acciones equivalentes mediante toque o teclado. SVG para representaciones geométricas posteriores.

Plan reordenado en el borrador 0.3 para validar primero el mayor riesgo: el tamaño de las casillas y el uso de las guías con el dedo en un teléfono real.

| Entrega | Resultado que se puede probar |
|---|---|
| 0.1 | Tabla 1–10 con regla horizontal, guía vertical, cruce enmarcado, franja de resultado y teclado. Se prueba en el dispositivo real a través de la red local |
| 0.2 | PWA: instalable, funciona sin conexión, aviso «Disponible sin conexión», preferencias locales |
| 0.3 | Ver como suma: paso a paso, añadir y quitar grupo, intercambiar, la serie se ilumina en cada paso |
| 0.4 | Menú (Tabla y Suma como modalidades) y ajustes con engranaje (idioma). «Ver como suma» sale de la pantalla principal |
| 0.5 | Tapar y revelar, como modalidad |
| 0.6 | Patrones, como modalidades: Espejo, Mismo resultado, Múltiplos |
| 0.7 | Prueba en familia con las actividades de la sección 5 y ajustes según lo observado |
| Después | Comparar (Atenuar y, si hace falta, Contraer), fichas, grupos de puntos, recta numérica, según lo que se observe |

*Reordenado en el borrador 0.4:* el menú se adelanta para que cada función nueva entre como modalidad y no sature la pantalla principal (sección 2.2). Comparar se separa de Tapar: necesita un panel propio para elegir series y no aporta lo suficiente para entrar antes.

Las entregas 0.1 a 0.7 forman la primera versión del laboratorio. Las siguientes se decidirán tras observar su uso.

### Arquitectura

TypeScript sin framework, con pocas capas:

- **Matemática:** funciones puras (`product`, `factorPairs`, `isMultiple`, `sumSteps`), sin DOM.
- **Estado:** un único objeto plano con acciones y suscriptores, sin librería.
- **Selector `cellView(state, r, c)`:** la única fuente de lo que muestra cada casilla (número o «?», marcas, atenuada, seleccionada). La tabla, la franja, las etiquetas ARIA y las explicaciones leen el producto **solo** a través de él. Así la regla de ocultación se garantiza en un único lugar.
- **Presentación:** las celdas se crean una sola vez y después solo se actualizan sus atributos `data-*`. El aspecto lo resuelve el CSS.
- **Instrumentos:** traducen Pointer Events y teclado en acciones.
- **Preferencias:** separadas de la exploración, en `localStorage` con número de versión. La exploración no se guarda.

No se crean abstracciones (registros de instrumentos, plugins) hasta que haya tres casos reales.

### Reglas técnicas

- Separar los factores reales, la selección, la visibilidad de las casillas y la presentación. Calcular cada producto a partir de sus dos factores.
- Incluir manifiesto, iconos y un service worker que guarde todos los recursos esenciales. Evitar fuentes, bibliotecas y servicios externos en tiempo de ejecución. Se usan fuentes del sistema. El service worker lo genera `vite-plugin-pwa` al compilar, porque conoce los nombres con hash de Vite y actualiza la caché de forma atómica. El registro está escrito a mano (`src/pwa.ts`), así que la app no carga ninguna librería del plugin.
- Textos de la interfaz en `src/i18n/es.ts` y `src/i18n/en.ts`, con tipos que avisan si falta una clave. No hay textos visibles en el código y no se usa librería de traducción.
- Colores como variables CSS con `light-dark()` y `color-scheme: light dark`. Cada elemento visual se comprueba en los dos temas.
- Las guías usan `touch-action: none` solo en las zonas que se arrastran, además de captura del puntero y ajuste a cada casilla.
- La primera carga requiere conexión. Mostrar «Disponible sin conexión» solo después de verificar la caché completa. Una actualización incompleta debe conservar la versión funcional anterior.
- **Política de actualización:** la versión nueva se descarga en segundo plano y espera. Se aplica solo cuando la app pasa a segundo plano, así que nunca se recarga mientras se usa. Al volver, se abre la versión nueva con la tabla limpia; la exploración no se guarda.
- Guardar únicamente preferencias locales. Abrir una sesión nueva con la tabla completa. «Restaurar» limpia la exploración y conserva las preferencias de accesibilidad.
- Toda acción de arrastre tendrá alternativa por toque. Evitar depender de gestos simultáneos, color, sonido o vibración.

## 7. Cómo decidir si funciona

Antes de ampliar el proyecto, observar una sesión corta en un teléfono real. Dejar que el niño intente cada tarea sin indicarle dónde tocar. Anotar en papel qué le resulta confuso, sin incorporar analítica a la aplicación.

- ¿Puede fijar la fila del 7 y desplazar la guía hasta el 8 sin perder la fila ni que el dedo le tape la respuesta?
- ¿Descubre por sí solo que puede arrastrar la guía desde el cruce y no solo desde el encabezado?
- ¿Puede explicar por qué 4 × 6 y 6 × 4 dan 24 usando los dos recorridos?
- ¿Puede el adulto preparar las columnas 2, 4 y 8, tapar el 8 y recuperar la vista completa?
- ¿Puede el niño predecir un producto oculto y decir cómo lo dedujo?
- ¿Puede distinguir las marcas del patrón sin depender del color?

### Comprobaciones antes de entregar

1. Verificar los 100 productos y el intercambio de factores, incluida la diagonal.
2. Comprobar los recorridos de 1 × 1, 4 × 6 y 10 × 10, también al retroceder.
3. Confirmar que el filtro 2, 4, 8 conserva 7 × 8 = 56 y que taparlo oculta el resultado en toda la interfaz.
4. Verificar las cuatro posiciones del 24 y una sola posición para el reflejo de 5 × 5.
5. Cerrar la aplicación, activar modo avión y abrirla de nuevo. Probar todas las herramientas entregadas.
6. Probar en vertical y horizontal, con teclado y con un solo dedo.
7. Cambiar entre las modalidades con 4 × 6. Comprobar que hay una sola modalidad activa y que la selección sigue en 4 × 6.
8. Elegir Suma, consultar otro producto y reabrir la aplicación sin conexión. Confirmar que empieza en Tabla, sin modalidad activa, y que conserva el idioma elegido.

**Criterio para ampliar el proyecto.** Si el niño encuentra el resultado pero no logra explicar el recorrido, revisar primero la representación de la suma. Si dos instrumentos producen la misma experiencia, conservar el más sencillo.

## 8. Registro de decisiones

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
| Ver como suma: tarjeta que empieza en cero, con «+», «−», «Intercambiar» y «Cerrar»; sin carrusel; botón y tarjeta debajo de la tabla | 0.3 |
| «Intercambiar» muestra las dos sumas completas (la anterior como referencia) en lugar de volver a cero | 0.3, tras probarla |
| La tabla manda en tamaño: casillas más grandes, y suma y resultado a unas 1.4 veces los números de la tabla | 0.3, tras probarla |
| Tarjeta de la suma compacta: título bajo la franja de resultado, «Intercambiar» y «Cerrar» en una fila, mismos tamaños táctiles | 0.3, tras probarla |
| La pantalla principal es solo la tabla con las guías; toda función para explorar es una modalidad opcional del menú | Borrador 0.4 |
| La 0.4 es el menú: Tabla y Suma como modalidades, una a la vez; «Ver como suma» sale de la pantalla principal | Borrador 0.4 |
| La app siempre empieza en Tabla, sin recordar la última modalidad | Borrador 0.4 |
| Ajustes con un engranaje, aparte del menú; en la 0.4 solo el idioma (Español, English, Según el dispositivo), aplicado al instante sin recargar; se quita `?lang=` | Borrador 0.4 |
| Tapar (0.5): modalidad del menú que tapa solo el cruce de las guías, con «Revelar»; mover una guía es otra pregunta; el reflejo queda como pista; sin combinarla con Suma por ahora | 0.5 |
| Ninguna modalidad tiene «Cerrar» en su panel (ni Tapar ni Suma): se cambia de modalidad solo desde el menú. Reemplaza a «En la modalidad Suma, «Cerrar» vuelve a Tabla» | 0.5, tras probarla |
| Plan: 0.5 Tapar y revelar, 0.6 Patrones, 0.7 prueba en familia; Comparar después | Borrador 0.4 |
| Dirección de la suma: convención «fila = grupos» (baja por la columna); «Intercambiar» muestra el recorrido por la fila | 0.3 |
| En horizontal, la tabla va a la izquierda y el resultado y la tarjeta a la derecha | 0.3 |
| Actualizaciones: se descargan en segundo plano y se aplican solo cuando la app pasa a segundo plano | 0.2 |
| Todo el código en inglés (identificadores, comentarios, archivos, commits) | 14/12/2026 |
| Interfaz en español e inglés desde la primera versión; idioma inicial según el dispositivo | 14/12/2026 |
| La app sigue el tema claro u oscuro del dispositivo, sin selector manual en la primera versión | 14/12/2026 |
| Registro de la interfaz en español: infinitivo impersonal («Tocar una casilla») | 14/12/2026 |
| Orientación principal: vertical | 14/12/2026 |
| Guías siempre visibles: las asas descansan en el margen hasta que se usan | 14/12/2026 |
| Idioma en la 0.1: `?lang=es`, `?lang=en` y `?lang=auto` en la dirección, recordado como preferencia. *Reemplazado en la 0.4 por los ajustes.* | 14/12/2026 |
| `vitest` como dependencia de desarrollo | 14/12/2026 |

### Propuestas (a la espera de confirmación)

| Propuesta | Sección |
|---|---|
| Fusionar Clásica y Reglas en «Tabla con guías» y descartar Dedos | 2.2 |
| Tabla siempre completa en pantalla, sin zoom, en la primera versión | 2.1 |
| Atenuar primero; Contraer después, si hace falta | 3.3 |
| Quitar «Pares e impares» y dejarlo como sugerencia dentro de Múltiplos de 2 | 3.4 |
| Sin color decorativo | 2.2 |

### Pendientes

| Pregunta | Afecta a |
|---|---|
| Lectura escolar de «7 × 6»: confirmar con el niño la convención de la suma | 2, 3.2 |
| Posición vertical del tablero en pantallas altas (arriba, centrado o abajo, al alcance del pulgar) | 0.1, según la prueba real |

### Historial

- **0.5 (entrega 0.5 del código):** modalidad Tapar.
- **0.4 (entrega 0.4 del código):** menú con Tabla y Suma, ajustes con idioma.
- **0.4:** principio «la pantalla principal es solo la tabla»; menú adelantado a la 0.4; ajustes con engranaje; plan reordenado.
- **0.3 (entrega 0.3 del código):** «Ver como suma» y su dirección.
- **0.3 (entrega 0.2 del código):** PWA sin conexión, política de actualización y publicación en GitHub Pages.
- **0.3:** observaciones de uso real; regla y guía como instrumento base; propuestas de simplificación; plan reordenado; arquitectura; registro de decisiones; código en inglés, interfaz bilingüe y tema claro/oscuro.
- **0.2:** borrador inicial.
