import { createMaze, findSolution, movePlayer, normalizeSeed } from './maze.js';
import { renderMazeSvg, THEMES } from './render.js';

const board = document.querySelector('#maze-board');
const status = document.querySelector('#status');
const sizeSelect = document.querySelector('#maze-size');
const braidSelect = document.querySelector('#braid-level');
const themeSelect = document.querySelector('#maze-theme');
const seedInput = document.querySelector('#seed-input');
const moveCount = document.querySelector('#move-count');
const seedValue = document.querySelector('#seed-value');
const details = document.querySelector('#maze-details');
const mazeTitle = document.querySelector('#maze-title');
const hintButton = document.querySelector('#show-hint');

let maze;
let solution = [];
let player = 0;
let moves = 0;
let showingHint = false;
let mapNumber = 0;

function randomSeed() {
  if (globalThis.crypto?.getRandomValues) {
    const value = new Uint32Array(1);
    globalThis.crypto.getRandomValues(value);
    return value[0];
  }
  return Math.floor(Math.random() * 0xffffffff);
}

function render() {
  if (!maze) return;
  document.body.dataset.theme = themeSelect.value;
  board.innerHTML = renderMazeSvg(maze, {
    theme: themeSelect.value,
    solution: showingHint ? solution : [],
    player,
    interactive: true
  });
  moveCount.textContent = String(moves);
  hintButton.textContent = showingHint ? 'Ocultar pista' : 'Ver pista';
  hintButton.setAttribute('aria-pressed', String(showingHint));
  mazeTitle.textContent = `RECORRIDO ${String(mapNumber).padStart(3, '0')}`;
  details.textContent = `${maze.cols} × ${maze.rows} celdas · ${Math.max(0, solution.length - 1)} pasos mínimos`;
  seedValue.textContent = String(maze.seed).padStart(8, '0');
}

function generateMaze(seedOverride) {
  const requestedSeed = seedOverride ?? seedInput.value.trim();
  const seed = requestedSeed === '' || requestedSeed === undefined ? randomSeed() : normalizeSeed(requestedSeed);
  const size = Number(sizeSelect.value);
  maze = createMaze(size, size, { seed, braidChance: Number(braidSelect.value) });
  solution = findSolution(maze);
  player = 0;
  moves = 0;
  showingHint = false;
  mapNumber++;
  status.textContent = `Mapa listo. Sigue la entrada E hasta la salida S; hay un recorrido de ${solution.length - 1} pasos mínimos.`;
  render();
}

function move(dx, dy) {
  if (!maze) return;
  const next = movePlayer(maze, player, dx, dy);
  if (next === player) return;
  player = next;
  moves++;
  if (player === maze.cells.length - 1) {
    status.textContent = `¡Salida encontrada en ${moves} ${moves === 1 ? 'paso' : 'pasos'}! Puedes crear otro mapa o descargar este.`;
  } else {
    status.textContent = `Vas por ${moves} ${moves === 1 ? 'paso' : 'pasos'}. Sigue buscando la salida.`;
  }
  render();
}

const keyMoves = {
  ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowDown: [0, 1], ArrowLeft: [-1, 0],
  w: [0, -1], d: [1, 0], s: [0, 1], a: [-1, 0]
};

document.addEventListener('keydown', event => {
  if (event.target instanceof HTMLElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(event.target.tagName)) return;
  const direction = keyMoves[event.key];
  if (!direction) return;
  event.preventDefault();
  move(...direction);
});

document.querySelector('#new-maze').addEventListener('click', () => generateMaze());
document.querySelector('#use-seed').addEventListener('click', () => {
  if (!seedInput.value.trim()) {
    status.textContent = 'Escribe una semilla para repetir un mapa o deja el campo vacío para azar.';
    seedInput.focus();
    return;
  }
  generateMaze(seedInput.value.trim());
});
seedInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') generateMaze(seedInput.value.trim());
});
sizeSelect.addEventListener('change', () => generateMaze());
braidSelect.addEventListener('change', () => generateMaze());
themeSelect.addEventListener('change', render);

document.querySelector('#restart').addEventListener('click', () => {
  player = 0;
  moves = 0;
  showingHint = false;
  status.textContent = 'De vuelta a la entrada. El laberinto sigue siendo el mismo.';
  render();
});
hintButton.addEventListener('click', () => {
  showingHint = !showingHint;
  status.textContent = showingHint ? 'La línea dorada muestra un camino posible hasta la salida.' : 'Pista oculta. Encuentra tu propio recorrido.';
  render();
});

document.querySelectorAll('[data-move]').forEach(button => {
  button.addEventListener('click', () => {
    const directions = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
    move(...directions[button.dataset.move]);
    board.focus({ preventScroll: true });
  });
});

board.addEventListener('click', event => {
  const target = event.target.closest('[data-cell]');
  if (!target || !maze) return;
  const next = Number(target.dataset.cell);
  const dx = next % maze.cols - player % maze.cols;
  const dy = Math.floor(next / maze.cols) - Math.floor(player / maze.cols);
  if (Math.abs(dx) + Math.abs(dy) === 1) move(dx, dy);
});

function exportSvg(includeHint = showingHint) {
  return renderMazeSvg(maze, {
    theme: themeSelect.value,
    solution: includeHint ? solution : [],
    includePlayer: false,
    interactive: false
  });
}

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

document.querySelector('#download-svg').addEventListener('click', () => {
  const svg = exportSvg();
  saveBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `laberinto-${maze.seed}.svg`);
  status.textContent = 'Mapa descargado en SVG. Puedes ampliarlo o imprimirlo sin perder calidad.';
});

document.querySelector('#download-png').addEventListener('click', () => {
  const svgBlob = new Blob([exportSvg()], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  const image = new Image();
  image.onload = () => {
    const scale = 3;
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth * scale;
    canvas.height = image.naturalHeight * scale;
    const context = canvas.getContext('2d');
    context.scale(scale, scale);
    context.drawImage(image, 0, 0);
    canvas.toBlob(blob => {
      if (blob) {
        saveBlob(blob, `laberinto-${maze.seed}.png`);
        status.textContent = 'Mapa descargado en PNG de alta resolución.';
      } else {
        status.textContent = 'No se pudo crear el PNG en este navegador. Prueba la descarga SVG.';
      }
      URL.revokeObjectURL(url);
    }, 'image/png');
  };
  image.onerror = () => {
    status.textContent = 'No se pudo preparar el PNG. Prueba la descarga SVG.';
    URL.revokeObjectURL(url);
  };
  image.src = url;
});

generateMaze();
