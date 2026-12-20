const test = require('node:test');
const assert = require('node:assert/strict');

(async () => {
  const { createMaze, findSolution, movePlayer, normalizeSeed } = await import('../src/maze.js');

  test('genera una ruta entre entrada y salida en varios tamaños y semillas', () => {
    for (const size of [5, 9, 15, 21, 31]) {
      for (let seed = 1; seed <= 20; seed++) {
        const maze = createMaze(size, size, { seed, braidChance: seed % 3 === 0 ? 0.2 : 0 });
        const path = findSolution(maze);
        assert.equal(path[0], 0);
        assert.equal(path.at(-1), maze.cells.length - 1);
        assert.ok(path.length >= 2);
      }
    }
  });

  test('paredes compartidas son recíprocas y las únicas salidas exteriores son entrada/salida', () => {
    const maze = createMaze(13, 11, { seed: 'atlas-2026', braidChance: 0.28 });
    for (let y = 0; y < maze.rows; y++) {
      for (let x = 0; x < maze.cols; x++) {
        const index = y * maze.cols + x;
        const cell = maze.cells[index];
        if (x < maze.cols - 1) assert.equal(cell.walls[1], maze.cells[index + 1].walls[3]);
        if (y < maze.rows - 1) assert.equal(cell.walls[2], maze.cells[index + maze.cols].walls[0]);
        if (x === 0 && index !== 0) assert.equal(cell.walls[3], 1);
        if (y === 0 && index !== 0) assert.equal(cell.walls[0], 1);
        if (x === maze.cols - 1 && index !== maze.cells.length - 1) assert.equal(cell.walls[1], 1);
        if (y === maze.rows - 1 && index !== maze.cells.length - 1) assert.equal(cell.walls[2], 1);
      }
    }
    assert.equal(maze.cells[0].walls[0], 0);
    assert.equal(maze.cells.at(-1).walls[2], 0);
  });

  test('una semilla repite el mismo mapa y semillas distintas pueden variar', () => {
    const first = createMaze(17, 17, { seed: 'cartografia', braidChance: 0.12 });
    const repeat = createMaze(17, 17, { seed: 'cartografia', braidChance: 0.12 });
    const other = createMaze(17, 17, { seed: 'brujula', braidChance: 0.12 });
    assert.deepEqual(first.cells, repeat.cells);
    assert.notDeepEqual(first.cells, other.cells);
    assert.equal(normalizeSeed('cartografia'), normalizeSeed('cartografia'));
  });

  test('movimiento solo atraviesa una abertura contigua', () => {
    const maze = createMaze(9, 9, { seed: 5341 });
    const path = findSolution(maze);
    const next = path[1];
    const dx = next % maze.cols - 0;
    const dy = Math.floor(next / maze.cols);
    assert.equal(movePlayer(maze, 0, dx, dy), next);
    assert.equal(movePlayer(maze, 0, -1, 0), 0);
    assert.equal(movePlayer(maze, 0, 1, 1), 0);
  });

  test('rechaza tamaños fuera del rango soportado', () => {
    assert.throws(() => createMaze(1, 10), RangeError);
    assert.throws(() => createMaze(61, 10), RangeError);
  });
})();
