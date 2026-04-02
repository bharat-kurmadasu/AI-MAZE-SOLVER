export interface GridNode {
  row: number;
  col: number;
  isStart: boolean;
  isEnd: boolean;
  isWall: boolean;
  isVisited: boolean;
  isPath: boolean;
  previousNode: GridNode | null;
}

export type DrawingMode = 'start' | 'end' | 'wall';

export interface MazeRequest {
  maze: number[][];
  start: [number, number];
  end: [number, number];
  algorithm: string;
}

export interface MazeResponse {
  path: number[][];
  message: string;
}
