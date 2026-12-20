# Laberinto vivo

Aplicación web para generar laberintos rejugables, resolverlos en pantalla y descargar el tablero como SVG o PNG.

## Problema que resuelve

Permite crear puzzles sin límite práctico y jugar desde el navegador, sin imprimirlos. La entrada y la salida están marcadas con letras y distintivos gráficos.

## Decisiones de diseño

La estética principal recuerda un atlas impreso: papel cálido, paredes verde oscuro, entrada terracota y salida dorada. También hay temas de plano técnico, noche eléctrica y jardín geométrico. La interfaz se adapta a escritorio y móvil.

El generador usa DFS con semillas reproducibles. El usuario elige entre cuatro tamaños, desde 9×9 hasta 31×31, y puede añadir pasajes alternativos. BFS construye una pista. El SVG común mantiene los mismos marcadores en la página y en ambas exportaciones.

La app funciona sin backend, paquetes de ejecución ni fuentes remotas. Se usan tipografías del sistema.

## Construcción y problemas resueltos

La primera prueba de concepto validó entrada, salida y movimiento con teclado. Webdev estaba vinculado al proyecto Trazos y no permitió inicializar otro proyecto en esta sesión. Por eso, Laberinto vivo se aisló en `laberintos/` y Trazos no se modificó.

Durante la auditoría se añadieron dimensiones explícitas al SVG. Esto permite que el navegador rasterice el PNG a tres veces las dimensiones naturales del SVG. Se retiró también la importación remota de Google Fonts para que la app no requiera conexión externa.

## Auditoría del 20 de diciembre de 2026

- Las pruebas automáticas cubren conectividad para varias semillas y tamaños, reciprocidad de paredes, entradas de borde, reproducibilidad, movimiento y tamaños inválidos. La última ejecución registró 5 pruebas aprobadas y 0 fallos.
- En el navegador se probaron los cuatro temas, los cuatro tamaños, la semilla repetible, la pista, los movimientos válidos e inválidos, los botones direccionales, el toque en celda y el reinicio. Cada acción produjo el estado esperado.
- La descarga SVG produjo un archivo con entrada/salida y dimensiones 566×614 en la semilla de prueba. El PNG se decodificó correctamente a 1698×1842.
- La consola no registró errores durante la exportación. Se capturaron vistas de escritorio y móvil.

## Estado

**Aplicación completada; fases 4–6 terminadas. Fase 7 en empaquetado y verificación del correo.** No publicar en GitHub, Notion ni URLs públicas.
