const DIRECTIONS = Object.freeze([
  { dx: 0, dy: -1, wall: 0, opposite: 2 },
  { dx: 1, dy: 0, wall: 1, opposite: 3 },
  { dx: 0, dy: 1, wall: 2, opposite: 0 },
  { dx: -1, dy: 0, wall: 3, opposite: 1 }
]);

export function normalizeSeed(seed) {
  if (typeof seed === 'number' && Number.isFinite(seed)) return seed >>> 0;
  const text = String(seed ?? '0');
  let hash = 2166136261;
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6D2B79F5;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

export function createMaze(cols = 15, rows = 15, options = {}) {
  if (!Number.isInteger(cols) || !Number.isInteger(rows) || cols < 2 || rows < 2 || cols > 60 || rows > 60) {
    throw new RangeError('El tamaño debe estar entre 2 y 60 celdas por lado.');
  }
  const seed = normalizeSeed(options.seed ?? 0);
  const random = seededRandom(seed);
  const braidChance = Math.min(0.6, Math.max(0, Number(options.braidChance) || 0));
  const cells = Array.from({ length: cols * rows }, () => ({ walls: [1, 1, 1, 1], visited: false }));
  const indexAt = (x, y) => y * cols + x;
  const stack = [0];
  cells[0].visited = true;

  while (stack.length) {
    const current = stack[stack.length - 1];
    const x = current % cols;
    const y = Math.floor(current / cols);
    const candidates = DIRECTIONS.map((direction, directionIndex) => ({
      direction,
      directionIndex,
      x: x + direction.dx,
      y: y + direction.dy
    })).filter(item => item.x >= 0 && item.x < cols && item.y >= 0 && item.y < rows && !cells[indexAt(item.x, item.y)].visited);

    if (!candidates.length) {
      stack.pop();
      continue;
    }

    const next = candidates[Math.floor(random() * candidates.length)];
    const nextIndex = indexAt(next.x, next.y);
    cells[current].walls[next.direction.wall] = 0;
    cells[nextIndex].walls[next.direction.opposite] = 0;
    cells[nextIndex].visited = true;
    stack.push(nextIndex);
  }

  if (braidChance > 0) {
    for (let current = 0; current < cells.length; current++) {
      const openCount = cells[current].walls.reduce((count, wall) => count + (wall ? 0 : 1), 0);
      if (openCount !== 1 || random() >= braidChance) continue;
      const x = current % cols;
      const y = Math.floor(current / cols);
      const closedNeighbors = DIRECTIONS.map(direction => ({ direction, x: x + direction.dx, y: y + direction.dy }))
        .filter(item => item.x >= 0 && item.x < cols && item.y >= 0 && item.y < rows && cells[current].walls[item.direction.wall]);
      if (!closedNeighbors.length) continue;
      const choice = closedNeighbors[Math.floor(random() * closedNeighbors.length)];
      const neighbor = indexAt(choice.x, choice.y);
      cells[current].walls[choice.direction.wall] = 0;
      cells[neighbor].walls[choice.direction.opposite] = 0;
    }
  }

  cells[0].walls[0] = 0;
  cells[cells.length - 1].walls[2] = 0;
  for (const cell of cells) delete cell.visited;
  return { cols, rows, seed, braidChance, cells };
}

export function findSolution(maze) {
  const start = 0;
  const finish = maze.cells.length - 1;
  const previous = new Int32Array(maze.cells.length);
  previous.fill(-2);
  previous[start] = -1;
  const queue = [start];

  for (let cursor = 0; cursor < queue.length && previous[finish] === -2; cursor++) {
    const current = queue[cursor];
    const x = current % maze.cols;
    const y = Math.floor(current / maze.cols);
    for (const direction of DIRECTIONS) {
      if (maze.cells[current].walls[direction.wall]) continue;
      const nx = x + direction.dx;
      const ny = y + direction.dy;
      if (nx < 0 || nx >= maze.cols || ny < 0 || ny >= maze.rows) continue;
      const next = ny * maze.cols + nx;
      if (previous[next] !== -2) continue;
      previous[next] = current;
      queue.push(next);
    }
  }

  if (previous[finish] === -2) return [];
  const path = [];
  for (let current = finish; current !== -1; current = previous[current]) path.push(current);
  return path.reverse();
}

export function movePlayer(maze, current, dx, dy) {
  const direction = DIRECTIONS.find(item => item.dx === dx && item.dy === dy);
  if (!direction || !Number.isInteger(current) || current < 0 || current >= maze.cells.length) return current;
  if (maze.cells[current].walls[direction.wall]) return current;
  const x = current % maze.cols + dx;
  const y = Math.floor(current / maze.cols) + dy;
  if (x < 0 || x >= maze.cols || y < 0 || y >= maze.rows) return current;
  return y * maze.cols + x;
}

export function canMove(maze, current, next) {
  if (!Number.isInteger(next) || next < 0 || next >= maze.cells.length) return false;
  const dx = next % maze.cols - current % maze.cols;
  const dy = Math.floor(next / maze.cols) - Math.floor(current / maze.cols);
  return Math.abs(dx) + Math.abs(dy) === 1 && movePlayer(maze, current, dx, dy) === next;
}
