# Requisitos — Laberinto vivo

## Requisitos del producto

1. Generar laberintos distintos bajo demanda, sin conexión ni servicios externos.
2. Mostrar siempre la entrada y la salida con texto/forma además del color.
3. Garantizar un recorrido entre entrada y salida en cada laberinto generado.
4. Permitir jugar dentro de la página con flechas del teclado, controles táctiles y toques en una celda adyacente válida.
5. Incluir tamaños graduados, varios temas visuales y una opción que ajuste la cantidad de pasajes alternativos.
6. Permitir reiniciar el recorrido sin regenerar el tablero y mostrar/ocultar una pista de solución.
7. Descargar el tablero como SVG y PNG, manteniendo entrada y salida marcadas.
8. Mantener la interfaz legible y operable en escritorio y móvil, con etiquetas, estados y foco visibles.
9. Mantener archivos fuente, instrucciones, memoria de construcción, pruebas y captura dentro del proyecto local.

## Criterios de aceptación

- La función generadora produce una ruta válida para múltiples semillas y tamaños.
- Las paredes compartidas de celdas vecinas son recíprocas.
- Una acción ilegal no mueve al jugador; una acción legal lo mueve una celda.
- La interfaz refleja cambios de semilla, tamaño, tema, pista, movimientos y victoria.
- La exportación SVG es parseable y conserva los marcadores; la exportación PNG se obtiene del mismo SVG.
- No hay errores de consola ni desbordamiento horizontal en 320 px o 1280 px.
