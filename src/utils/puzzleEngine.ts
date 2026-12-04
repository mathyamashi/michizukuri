import { Coord, Difficulty, PuzzleDefinition } from '../types/puzzle';

const DIRS: Coord[] = [
  { r: -1, c: 0 },
  { r: 1, c: 0 },
  { r: 0, c: -1 },
  { r: 0, c: 1 },
];

export function coordKey(c: Coord): string {
  return `${c.r},${c.c}`;
}

export function sameCoord(a: Coord, b: Coord): boolean {
  return a.r === b.r && a.c === b.c;
}

export function isAdjacent(a: Coord, b: Coord): boolean {
  return Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;
}

function inBounds(r: number, c: number, rows: number, cols: number): boolean {
  return r >= 0 && r < rows && c >= 0 && c < cols;
}

/**
 * Checks whether every unvisited free cell is reachable from `current`
 * and whether no non-goal unvisited cell has become a dead-end (degree 0, or degree 1 when not adjacent to current).
 */
function hasConnectivityAndNoTraps(
  rows: number,
  cols: number,
  blocked: boolean[][],
  visited: boolean[][],
  current: Coord,
  goal: Coord,
  remainingCount: number
): boolean {
  // BFS from current across unvisited cells
  const seen = Array.from({ length: rows }, () => Array(cols).fill(false));
  const queue: Coord[] = [current];
  seen[current.r][current.c] = true;
  let reachedUnvisited = 0;

  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const d of DIRS) {
      const nr = cur.r + d.r;
      const nc = cur.c + d.c;
      if (!inBounds(nr, nc, rows, cols)) continue;
      if (blocked[nr][nc] || visited[nr][nc] || seen[nr][nc]) continue;
      seen[nr][nc] = true;
      reachedUnvisited++;
      queue.push({ r: nr, c: nc });
    }
  }

  if (reachedUnvisited < remainingCount) {
    return false;
  }

  // Check degree-1 forced dead-ends among non-goal unvisited cells
  let degreeOneCount = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (blocked[r][c] || visited[r][c]) continue;
      if (r === goal.r && c === goal.c) continue;

      let deg = 0;
      let adjToCurrent = false;
      for (const d of DIRS) {
        const nr = r + d.r;
        const nc = c + d.c;
        if (!inBounds(nr, nc, rows, cols)) continue;
        if (nr === current.r && nc === current.c) {
          adjToCurrent = true;
          deg++;
        } else if (!blocked[nr][nc] && !visited[nr][nc]) {
          deg++;
        }
      }

      if (deg === 0) return false;
      if (deg === 1 && !adjToCurrent) {
        // An unvisited non-goal cell with only 1 available exit cannot be both entered and exited
        return false;
      }
      if (deg === 1 && adjToCurrent) {
        degreeOneCount++;
        if (degreeOneCount > 1) return false;
      }
    }
  }

  return true;
}

/**
 * Solves a grid path puzzle from start to goal visiting every non-obstacle cell once.
 */
export function solvePuzzle(
  rows: number,
  cols: number,
  start: Coord,
  goal: Coord,
  obstacles: Coord[],
  maxSteps = 40000
): Coord[] | null {
  const blocked = Array.from({ length: rows }, () => Array(cols).fill(false));
  for (const obs of obstacles) {
    if (inBounds(obs.r, obs.c, rows, cols)) {
      blocked[obs.r][obs.c] = true;
    }
  }

  if (blocked[start.r][start.c] || blocked[goal.r][goal.c]) return null;

  const totalFree = rows * cols - obstacles.length;
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
  visited[start.r][start.c] = true;

  const path: Coord[] = [start];
  let steps = 0;

  function countFreeNeighbors(r: number, c: number): number {
    let cnt = 0;
    for (const d of DIRS) {
      const nr = r + d.r;
      const nc = c + d.c;
      if (inBounds(nr, nc, rows, cols) && !blocked[nr][nc] && !visited[nr][nc]) {
        cnt++;
      }
    }
    return cnt;
  }

  function dfs(cur: Coord): boolean {
    steps++;
    if (steps > maxSteps) return false;

    if (path.length === totalFree) {
      return sameCoord(cur, goal);
    }

    const remaining = totalFree - path.length;

    // Collect valid next moves
    const candidates: { coord: Coord; score: number }[] = [];
    for (const d of DIRS) {
      const nr = cur.r + d.r;
      const nc = cur.c + d.c;
      if (!inBounds(nr, nc, rows, cols)) continue;
      if (blocked[nr][nc] || visited[nr][nc]) continue;

      // Only enter goal as the very last step
      if (nr === goal.r && nc === goal.c && remaining > 1) continue;

      const deg = countFreeNeighbors(nr, nc);
      candidates.push({
        coord: { r: nr, c: nc },
        score: deg,
      });
    }

    // Warnsdorff heuristic: visit cells with fewer exits first
    candidates.sort((a, b) => a.score - b.score);

    for (const cand of candidates) {
      const next = cand.coord;
      visited[next.r][next.c] = true;
      path.push(next);

      const nextRemaining = totalFree - path.length;
      if (
        nextRemaining === 0 ||
        hasConnectivityAndNoTraps(rows, cols, blocked, visited, next, goal, nextRemaining)
      ) {
        if (dfs(next)) return true;
      }

      path.pop();
      visited[next.r][next.c] = false;
    }

    return false;
  }

  return dfs(start) ? [...path] : null;
}

/**
 * Finds any unvisited non-obstacle cells that are currently unreachable from the tip of the player's path
 * (helpful for gentle trial-and-error feedback).
 */
export function findUnreachableCells(puzzle: PuzzleDefinition, currentPath: Coord[]): Coord[] {
  if (currentPath.length === 0) return [];
  const { rows, cols, obstacles } = puzzle;
  const blocked = Array.from({ length: rows }, () => Array(cols).fill(false));
  for (const o of obstacles) blocked[o.r][o.c] = true;

  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
  for (const c of currentPath) visited[c.r][c.c] = true;

  const head = currentPath[currentPath.length - 1];
  const seen = Array.from({ length: rows }, () => Array(cols).fill(false));
  const queue: Coord[] = [head];
  seen[head.r][head.c] = true;

  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const d of DIRS) {
      const nr = cur.r + d.r;
      const nc = cur.c + d.c;
      if (!inBounds(nr, nc, rows, cols)) continue;
      if (blocked[nr][nc] || visited[nr][nc] || seen[nr][nc]) continue;
      seen[nr][nc] = true;
      queue.push({ r: nr, c: nc });
    }
  }

  const unreachable: Coord[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!blocked[r][c] && !visited[r][c] && !seen[r][c]) {
        unreachable.push({ r, c });
      }
    }
  }
  return unreachable;
}

function makePuzzle(
  id: string,
  numberLabel: string,
  categoryLabel: string,
  difficulty: Difficulty,
  difficultyLabel: string,
  title: string,
  rows: number,
  cols: number,
  start: Coord,
  goal: Coord,
  obstacles: Coord[]
): PuzzleDefinition {
  const solution = solvePuzzle(rows, cols, start, goal, obstacles, 100000);
  if (!solution) {
    throw new Error(`Invalid puzzle definition for ${id}`);
  }
  return {
    id,
    numberLabel,
    categoryLabel,
    difficulty,
    difficultyLabel,
    title,
    rows,
    cols,
    start,
    goal,
    obstacles,
    solution,
  };
}

/**
 * The exact "れい" (Example) shown at the top of the workbook page in the user's photo!
 */
export const EXAMPLE_PUZZLE: PuzzleDefinition = {
  id: 'example',
  numberLabel: 'れい',
  categoryLabel: '図形 やさしい',
  difficulty: 'beginner',
  difficultyLabel: '初級',
  title: 'れいだい（5×5）',
  rows: 5,
  cols: 5,
  start: { r: 0, c: 0 },
  goal: { r: 4, c: 4 },
  obstacles: [
    { r: 2, c: 3 },
    { r: 4, c: 2 },
  ],
  solution: [
    { r: 0, c: 0 },
    { r: 1, c: 0 },
    { r: 2, c: 0 },
    { r: 3, c: 0 },
    { r: 4, c: 0 },
    { r: 4, c: 1 },
    { r: 3, c: 1 },
    { r: 3, c: 2 },
    { r: 2, c: 2 },
    { r: 2, c: 1 },
    { r: 1, c: 1 },
    { r: 0, c: 1 },
    { r: 0, c: 2 },
    { r: 1, c: 2 },
    { r: 1, c: 3 },
    { r: 0, c: 3 },
    { r: 0, c: 4 },
    { r: 1, c: 4 },
    { r: 2, c: 4 },
    { r: 3, c: 4 },
    { r: 3, c: 3 },
    { r: 4, c: 3 },
    { r: 4, c: 4 },
  ],
};

/**
 * Curated workbook puzzles!
 * Stage "初級 6" is the exact puzzle from the user's uploaded photo.
 */
export const CURATED_PUZZLES: PuzzleDefinition[] = [
  makePuzzle(
    'b-1',
    '1',
    '図形 やさしい',
    'beginner',
    '初級',
    'はじめてのみち（4×4）',
    4,
    4,
    { r: 0, c: 0 },
    { r: 3, c: 3 },
    [{ r: 1, c: 2 }]
  ),
  makePuzzle(
    'b-2',
    '2',
    '図形 やさしい',
    'beginner',
    '初級',
    'かどをまがろう（4×4）',
    4,
    4,
    { r: 0, c: 0 },
    { r: 3, c: 0 },
    [{ r: 1, c: 2 }, { r: 2, c: 2 }]
  ),
  makePuzzle(
    'b-3',
    '3',
    '図形 やさしい',
    'beginner',
    '初級',
    'ふたりのペンギン（5×5）',
    5,
    5,
    { r: 0, c: 0 },
    { r: 4, c: 4 },
    [{ r: 1, c: 2 }, { r: 3, c: 1 }]
  ),
  makePuzzle(
    'b-4',
    '4',
    '図形 やさしい',
    'beginner',
    '初級',
    'とおりぬけの工夫（5×5）',
    5,
    5,
    { r: 0, c: 0 },
    { r: 4, c: 4 },
    [{ r: 1, c: 3 }, { r: 2, c: 1 }]
  ),
  makePuzzle(
    'b-5',
    '5',
    '図形 やさしい',
    'beginner',
    '初級',
    'みぎしたをめざせ（5×5）',
    5,
    5,
    { r: 0, c: 0 },
    { r: 4, c: 4 },
    [{ r: 0, c: 4 }, { r: 2, c: 1 }, { r: 3, c: 4 }, { r: 3, c: 3 }]
  ),
  makePuzzle(
    'm-1',
    '1',
    '図形 ふつう',
    'intermediate',
    '中級',
    'ひろい氷のうえ（6×6）',
    6,
    6,
    { r: 0, c: 0 },
    { r: 5, c: 5 },
    [{ r: 1, c: 2 }, { r: 2, c: 4 }, { r: 4, c: 1 }]
  ),
  makePuzzle(
    'm-2',
    '2',
    '図形 ふつう',
    'intermediate',
    '中級',
    'うずまきルート（6×6）',
    6,
    6,
    { r: 0, c: 0 },
    { r: 5, c: 5 },
    [{ r: 1, c: 2 }, { r: 2, c: 4 }, { r: 3, c: 0 }]
  ),
  makePuzzle(
    'm-3',
    '3',
    '図形 ふつう',
    'intermediate',
    '中級',
    'よこぎるペンギン（6×6）',
    6,
    6,
    { r: 0, c: 0 },
    { r: 5, c: 0 },
    [{ r: 1, c: 3 }, { r: 2, c: 1 }, { r: 3, c: 4 }, { r: 4, c: 2 }]
  ),
  makePuzzle(
    'm-4',
    '4',
    '図形 ふつう',
    'intermediate',
    '中級',
    'まんなかの島（6×6）',
    6,
    6,
    { r: 0, c: 0 },
    { r: 5, c: 5 },
    [{ r: 2, c: 2 }, { r: 2, c: 3 }, { r: 3, c: 2 }]
  ),
  makePuzzle(
    'a-1',
    '1',
    '図形 チャレンジ',
    'advanced',
    '上級',
    'ペンギンの迷路（7×7）',
    7,
    7,
    { r: 0, c: 0 },
    { r: 6, c: 6 },
    [{ r: 1, c: 2 }, { r: 2, c: 4 }, { r: 3, c: 1 }, { r: 4, c: 3 }]
  ),
  makePuzzle(
    'a-2',
    '2',
    '図形 チャレンジ',
    'advanced',
    '上級',
    '7×7の難問（7×7）',
    7,
    7,
    { r: 0, c: 0 },
    { r: 6, c: 6 },
    [{ r: 1, c: 2 }, { r: 0, c: 4 }, { r: 3, c: 5 }, { r: 4, c: 5 }, { r: 5, c: 0 }, { r: 6, c: 0 }]
  ),
  makePuzzle(
    'a-3',
    '3',
    '図形 チャレンジ',
    'advanced',
    '上級',
    'おおいわとペンギン（7×7）',
    7,
    7,
    { r: 0, c: 0 },
    { r: 6, c: 0 },
    [{ r: 1, c: 3 }, { r: 2, c: 1 }, { r: 2, c: 5 }, { r: 4, c: 2 }]
  ),
];

function quickDegreeCheck(
  rows: number,
  cols: number,
  start: Coord,
  goal: Coord,
  obstacles: Coord[]
): boolean {
  const blocked = Array.from({ length: rows }, () => Array(cols).fill(false));
  for (const o of obstacles) blocked[o.r][o.c] = true;

  // Parity check on checkerboard
  let evenCount = 0;
  let oddCount = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (blocked[r][c]) continue;
      if ((r + c) % 2 === 0) evenCount++;
      else oddCount++;

      const isEndpoint = sameCoord({ r, c }, start) || sameCoord({ r, c }, goal);
      let deg = 0;
      for (const d of DIRS) {
        const nr = r + d.r;
        const nc = c + d.c;
        if (inBounds(nr, nc, rows, cols) && !blocked[nr][nc]) deg++;
      }
      if (isEndpoint && deg < 1) return false;
      if (!isEndpoint && deg < 2) return false;
    }
  }

  const startEven = (start.r + start.c) % 2 === 0;
  const goalEven = (goal.r + goal.c) % 2 === 0;
  if (startEven && goalEven) {
    if (evenCount !== oddCount + 1) return false;
  } else if (!startEven && !goalEven) {
    if (oddCount !== evenCount + 1) return false;
  } else {
    if (evenCount !== oddCount) return false;
  }

  return true;
}

/**
 * Generates a fresh, guaranteed-solvable puzzle for the requested difficulty.
 */
export function generateRandomPuzzle(difficulty: Difficulty, seedNumber = 1): PuzzleDefinition {
  const config: Record<
    Difficulty,
    { rows: number; cols: number; obstacleRange: [number, number]; label: string; category: string }
  > = {
    beginner: { rows: 5, cols: 5, obstacleRange: [2, 3], label: '初級', category: '図形 やさしい' },
    intermediate: { rows: 6, cols: 6, obstacleRange: [3, 5], label: '中級', category: '図形 ふつう' },
    advanced: { rows: 7, cols: 7, obstacleRange: [5, 7], label: '上級', category: '図形 チャレンジ' },
  };

  const { rows, cols, obstacleRange, label, category } = config[difficulty];
  const start: Coord = { r: 0, c: 0 };
  const goalChoices: Coord[] = [
    { r: rows - 1, c: cols - 1 },
    { r: rows - 1, c: 0 },
    { r: 0, c: cols - 1 },
  ];

  for (let attempt = 0; attempt < 200; attempt++) {
    const goal = goalChoices[Math.floor(Math.random() * goalChoices.length)];
    const obsCount =
      obstacleRange[0] + Math.floor(Math.random() * (obstacleRange[1] - obstacleRange[0] + 1));

    const candidates: Coord[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if ((r === start.r && c === start.c) || (r === goal.r && c === goal.c)) continue;
        candidates.push({ r, c });
      }
    }

    // Fisher-Yates shuffle
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }

    const obstacles = candidates.slice(0, obsCount);
    if (!quickDegreeCheck(rows, cols, start, goal, obstacles)) continue;

    const solution = solvePuzzle(rows, cols, start, goal, obstacles, 15000);
    if (solution) {
      return {
        id: `gen-${Date.now()}-${seedNumber}`,
        numberLabel: String(seedNumber),
        categoryLabel: category,
        difficulty,
        difficultyLabel: label,
        title: `ランダム問題（${rows}×${cols}）`,
        rows,
        cols,
        start,
        goal,
        obstacles,
        solution,
        isGenerated: true,
      };
    }
  }

  // Safe fallback if random sampling hits budget
  const fallback = CURATED_PUZZLES.find((p) => p.difficulty === difficulty) ?? CURATED_PUZZLES[2];
  return {
    ...fallback,
    id: `gen-fallback-${Date.now()}-${seedNumber}`,
    numberLabel: String(seedNumber),
    title: `ランダム問題（${fallback.rows}×${fallback.cols}）`,
    isGenerated: true,
  };
}
