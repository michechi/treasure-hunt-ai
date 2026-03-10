export const GRID = 14;
export const CELL = 32;
export const VISION = 3;
export const T = { GRASS: 0, FOREST: 1, MOUNTAIN: 2, WATER: 3, SAND: 4 };
export const PASSABLE = new Set([T.GRASS, T.FOREST, T.SAND]);
export const TSTYLE = {
  [T.GRASS]: { bg: "#3d6b35", e: "" },
  [T.FOREST]: { bg: "#245e30", e: "🌲" },
  [T.MOUNTAIN]: { bg: "#5a5a6a", e: "⛰️" },
  [T.WATER]: { bg: "#2266a0", e: "🌊" },
  [T.SAND]: { bg: "#b89a3a", e: "" },
};

export function rand(n) { return Math.floor(Math.random() * n); }
export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

export function generateGame() {
  const map = Array.from({ length: GRID }, () =>
    Array.from({ length: GRID }, () => {
      const r = Math.random();
      return r < 0.48 ? T.GRASS : r < 0.68 ? T.FOREST : r < 0.80 ? T.MOUNTAIN : r < 0.90 ? T.WATER : T.SAND;
    })
  );
  for (let d = 0; d < 2; d++) for (let d2 = 0; d2 < 2; d2++) {
    if (d < GRID && d2 < GRID) map[d][d2] = T.GRASS;
    if (GRID - 1 - d >= 0 && GRID - 1 - d2 >= 0) map[GRID - 1 - d][GRID - 1 - d2] = T.GRASS;
  }

  let treasure;
  do { treasure = { x: 3 + rand(GRID - 6), y: 3 + rand(GRID - 6) }; }
  while (!PASSABLE.has(map[treasure.y][treasure.x]));
  map[treasure.y][treasure.x] = T.GRASS;

  const quadrant = `${treasure.y < GRID / 2 ? "NORD" : "SUD"}-${treasure.x < GRID / 2 ? "OVEST" : "EST"}`;
  const rowHint = treasure.y < GRID / 3 ? "nella parte alta" : treasure.y >= 2 * GRID / 3 ? "nella parte bassa" : "a metà altezza";
  const colHint = treasure.x < GRID / 3 ? "verso sinistra" : treasure.x >= 2 * GRID / 3 ? "verso destra" : "al centro orizzontale";
  const nb = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const near = new Set();
  for (const [dx, dy] of nb) {
    const nx = treasure.x + dx, ny = treasure.y + dy;
    if (nx >= 0 && nx < GRID && ny >= 0 && ny < GRID) near.add(map[ny][nx]);
  }
  const adjHint = near.has(T.WATER) ? "adiacente all'acqua 🌊" :
    near.has(T.FOREST) ? "adiacente alla foresta 🌲" :
    near.has(T.MOUNTAIN) ? "adiacente alle montagne ⛰️" : "circondato da terreno aperto";

  const clues = [
    { id: 1, text: `Il tesoro si trova nel quadrante ${quadrant} della mappa.`, unlocked: false },
    { id: 2, text: `Il tesoro è ${rowHint} della mappa, e ${colHint}.`, unlocked: false },
    { id: 3, text: `Il tesoro è ${adjHint}. Coordinate approssimative: riga ~${treasure.y}, colonna ~${treasure.x}.`, unlocked: false },
  ];

  const scrolls = [];
  const used = new Set([`0,0`, `${GRID - 1},${GRID - 1}`, `${treasure.x},${treasure.y}`]);
  for (let i = 0; i < 4; i++) {
    let p, tries = 0;
    do { p = { x: rand(GRID), y: rand(GRID) }; tries++; }
    while ((!PASSABLE.has(map[p.y][p.x]) || used.has(`${p.x},${p.y}`)) && tries < 200);
    used.add(`${p.x},${p.y}`);
    scrolls.push({ ...p, found: false });
  }
  return { map, treasure, clues, scrolls };
}

export function bfs(map, start, end) {
  if (start.x === end.x && start.y === end.y) return [];
  const q = [start], visited = new Set([`${start.x},${start.y}`]), parent = {};
  const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  while (q.length) {
    const c = q.shift();
    for (const [dx, dy] of dirs) {
      const nx = c.x + dx, ny = c.y + dy, k = `${nx},${ny}`;
      if (nx >= 0 && nx < GRID && ny >= 0 && ny < GRID && !visited.has(k) && PASSABLE.has(map[ny][nx])) {
        visited.add(k); parent[k] = c;
        if (nx === end.x && ny === end.y) {
          const path = []; let p = { x: nx, y: ny };
          while (p.x !== start.x || p.y !== start.y) { path.unshift(p); p = parent[`${p.x},${p.y}`]; }
          return path;
        }
        q.push({ x: nx, y: ny });
      }
    }
  }
  return [];
}
