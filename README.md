# Laberinto vivo

Generador web de laberintos aleatorios que se pueden resolver en pantalla y descargar como SVG o PNG. Entrada y salida aparecen marcadas en cada mapa.

## Uso

Abre la aplicación en un servidor estático local. Desde esta carpeta ejecuta:

```bash
python3 -m http.server 8080
```

Luego visita `http://localhost:8080/`. No se necesitan paquetes externos para ejecutar la aplicación.

## Controles

- **Crear laberinto:** genera otro tablero aleatorio. Escribe una semilla y pulsa **Usar** para repetir un tablero concreto.
- **Tamaño:** cambia entre 9×9, 15×15, 21×21 y 31×31 celdas.
- **Pasajes alternativos:** añade atajos para variar el tipo de recorrido.
- **Estética:** elige Papel de archivo, Plano técnico, Noche eléctrica o Jardín geométrico.
- **Movimiento:** usa las flechas o WASD, los botones direccionales o toca una celda abierta contigua.
- **Ver pista:** muestra u oculta una ruta posible.
- **Volver al inicio:** reinicia el marcador sin cambiar el mapa.
- **Descargar SVG / PNG:** guarda el tablero con las marcas de entrada y salida.

## Pruebas

Con Node.js 18 o posterior:

```bash
npm test
```

Las pruebas cubren conectividad, semillas, reciprocidad de paredes, movimiento y límites de tamaño.

## Archivos

`src/maze.js` contiene la generación y búsqueda de rutas. `src/render.js` produce SVG. `src/app.js` conecta la interfaz. `tests/maze.test.cjs` ejecuta las pruebas.
