# Arquitectura — Laberinto vivo

## Producto

Aplicación web estática en español para generar, resolver y descargar laberintos. La generación, la solución de referencia y el movimiento del jugador se ejecutan en el navegador; no requiere servidor de datos ni dependencias externas.

## Arquitectura técnica

- `index.html`: estructura semántica, controles y tablero.
- `style.css`: interfaz adaptable, accesibilidad y temas visuales.
- `src/maze.js`: generador determinista por semilla, apertura de pasajes opcionales, búsqueda BFS y validación de movimientos.
- `src/render.js`: salida SVG vectorial del laberinto, marcadores, solución opcional y jugador.
- `src/app.js`: eventos de interfaz, teclado, controles táctiles, generación y exportación SVG/PNG.
- `tests/maze.test.cjs`: pruebas de conectividad, simetría de paredes, semillas y movimientos legales.

El tablero se dibuja como SVG. Las exportaciones se derivan del mismo SVG que se muestra en pantalla, para mantener las marcas de entrada y salida idénticas.

## Diseño

Estilos considerados para la dirección visual, con probabilidades pequeñas tomadas de la cola de la distribución de estilo:

- Archivo cartográfico — 0,07: papel cálido, tinta de imprenta y marcas de ruta.
- Jardín geométrico — 0,04: verdes vegetales y caminos claros.
- Plano técnico nocturno — 0,02: azul profundo y líneas luminosas.

Dirección elegida: **Archivo cartográfico**. La interfaz principal recuerda una hoja de un atlas de bolsillo; cuatro temas en el selector cambian la paleta del tablero, no alteran su legibilidad.

- **Principios:** el laberinto ocupa el centro visual; las acciones quedan a mano; entrada y salida nunca dependen solo del color; los controles funcionan con teclado y tacto.
- **Paleta:** marfil y tinta verde oscura para lectura prolongada; terracota para la entrada y oro para la salida.
- **Composición:** tablero amplio junto a una columna compacta de generación y ayuda; en móvil, controles sobre el tablero.
- **Motivos:** número de recorrido, línea de ruta y medallones E/S.
- **Interacción:** generar cambia semilla, reiniciar conserva el tablero y la pista revela la solución sin mover al jugador.
- **Animación:** transiciones cortas de color y movimiento del marcador; sin animación continua.
- **Tipografía:** titulares serif editoriales y sans-serif de interfaz con jerarquía clara.
- **Marca:** Laberinto vivo, herramienta de puzzles visuales para pantalla e impresión; curiosa, clara y jugable.
- **Voz:** instrucciones cortas y exploratorias, sin mensajes promocionales genéricos.
