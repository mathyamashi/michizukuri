export interface Coord {
  r: number;
  c: number;
}

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type Impression = 'easy' | 'fun' | 'hard';

export interface PuzzleDefinition {
  id: string;
  numberLabel: string;
  categoryLabel: string;
  difficulty: Difficulty;
  difficultyLabel: string;
  title: string;
  rows: number;
  cols: number;
  start: Coord;
  goal: Coord;
  obstacles: Coord[];
  solution: Coord[];
  isGenerated?: boolean;
}

export interface StageRecord {
  cleared: boolean;
  impression?: Impression;
  bestMoves?: number;
  clearedAt?: string;
}

export type ProgressMap = Record<string, StageRecord>;

export type GameStatus = 'PLAYING' | 'GOAL_INCOMPLETE' | 'CLEARED';
