export const THEMES = Object.freeze({
  paper: { name: 'Papel de archivo', background: '#f5efe1', wall: '#234239', entry: '#bb573d', exit: '#a97928', player: '#d95e3d', solution: '#dba747', label: '#314e43' },
  blueprint: { name: 'Plano técnico', background: '#153653', wall: '#b4d7ea', entry: '#66e7b1', exit: '#ffd178', player: '#ff916e', solution: '#4c89b6', label: '#d4eaf4' },
  night: { name: 'Noche eléctrica', background: '#17182d', wall: '#9da7ff', entry: '#69e4bd', exit: '#ffcf69', player: '#ff806f', solution: '#575d94', label: '#ecebff' },
  garden: { name: 'Jardín geométrico', background: '#e8f0e4', wall: '#365b42', entry: '#cb6d49', exit: '#a98529', player: '#c74e38', solution: '#8db27c', label: '#365b42' }
});

export function renderMazeSvg(maze, options = {}) {
  const theme = THEMES[options.theme] || THEMES.paper;
  const cellSize = Math.max(12, Math.min(34, Number(options.cellSize) || Math.floor(620 / Math.max(maze.cols, maze.rows))));
  const side = 28;
  const top = 54;
  const bottom = 50;
  const mazeWidth = maze.cols * cellSize;
  const mazeHeight = maze.rows * cellSize;
  const width = mazeWidth + side * 2;
  const height = mazeHeight + top + bottom;
  const startCenter = { x: side + cellSize / 2, y: top + cellSize / 2 };
  const goalCenter = { x: side + mazeWidth - cellSize / 2, y: top + mazeHeight - cellSize / 2 };
  const solution = Array.isArray(options.solution) ? options.solution : [];
  const solutionPath = solution.length
    ? `<path d="${solution.map((cell, index) => {
      const x = side + (cell % maze.cols + .5) * cellSize;
      const y = top + (Math.floor(cell / maze.cols) + .5) * cellSize;
      return `${index ? 'L' : 'M'} ${x} ${y}`;
    }).join(' ')}" fill="none" stroke="${theme.solution}" stroke-width="${Math.max(4, cellSize * .28)}" stroke-linecap="round" stroke-linejoin="round" opacity=".82"/>`
    : '';

  let walls = '';
  maze.cells.forEach((cell, index) => {
    const x = index % maze.cols;
    const y = Math.floor(index / maze.cols);
    const left = side + x * cellSize;
    const topEdge = top + y * cellSize;
    if (cell.walls[0]) walls += `M ${left} ${topEdge} h ${cellSize} `;
    if (cell.walls[3]) walls += `M ${left} ${topEdge} v ${cellSize} `;
    if (x === maze.cols - 1 && cell.walls[1]) walls += `M ${left + cellSize} ${topEdge} v ${cellSize} `;
    if (y === maze.rows - 1 && cell.walls[2]) walls += `M ${left} ${topEdge + cellSize} h ${cellSize} `;
  });

  let tapTargets = '';
  if (options.interactive) {
    maze.cells.forEach((_, index) => {
      const x = side + (index % maze.cols) * cellSize;
      const y = top + Math.floor(index / maze.cols) * cellSize;
      tapTargets += `<rect class="maze-cell-target" data-cell="${index}" x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" fill="transparent"/>`;
    });
  }

  const player = Number.isInteger(options.player) && options.includePlayer !== false
    ? (() => {
      const x = side + (options.player % maze.cols + .5) * cellSize;
      const y = top + (Math.floor(options.player / maze.cols) + .5) * cellSize;
      return `<circle cx="${x}" cy="${y}" r="${cellSize * .23}" fill="${theme.player}" stroke="${theme.background}" stroke-width="${Math.max(2, cellSize * .08)}"/>`;
    })()
    : '';

  const startLabel = `<g font-family="system-ui, sans-serif" font-weight="800"><circle cx="${startCenter.x}" cy="20" r="11" fill="${theme.entry}"/><text x="${startCenter.x}" y="24" text-anchor="middle" font-size="10" fill="${theme.background}">E</text><text x="${side + cellSize + 2}" y="24" font-size="10" fill="${theme.label}">ENTRADA</text></g>`;
  const exitLabel = `<g font-family="system-ui, sans-serif" font-weight="800"><circle cx="${goalCenter.x}" cy="${height - 18}" r="11" fill="${theme.exit}"/><text x="${goalCenter.x}" y="${height - 14}" text-anchor="middle" font-size="10" fill="${theme.background}">S</text><text x="${goalCenter.x - 16}" y="${height - 14}" text-anchor="end" font-size="10" fill="${theme.label}">SALIDA</text></g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Laberinto de ${maze.cols} por ${maze.rows} celdas. Entrada arriba a la izquierda y salida abajo a la derecha." data-maze="${maze.cols}x${maze.rows}">
  <rect width="${width}" height="${height}" rx="18" fill="${theme.background}"/>
  <path d="M 14 43 H ${width - 14}" stroke="${theme.wall}" stroke-opacity=".16"/>
  ${startLabel}
  ${solutionPath}
  <path d="${walls}" fill="none" stroke="${theme.wall}" stroke-width="${Math.max(1.7, cellSize * .105)}" stroke-linecap="square" stroke-linejoin="round"/>
  ${tapTargets}
  ${player}
  ${exitLabel}
</svg>`;
}
