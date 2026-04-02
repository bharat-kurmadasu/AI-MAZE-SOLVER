import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { Play, RotateCcw, Trash2, MousePointer2, Flag, Target, AlertCircle, Settings2, Loader2 } from 'lucide-react';
import Node from './Node';
import { GridNode, DrawingMode, MazeRequest, MazeResponse } from '../types';

const ROWS = 20;
const COLS = 20;

const createInitialGrid = (): GridNode[][] => {
  const grid: GridNode[][] = [];
  for (let row = 0; row < ROWS; row++) {
    const currentRow: GridNode[] = [];
    for (let col = 0; col < COLS; col++) {
      currentRow.push({
        row,
        col,
        isStart:      row === 9 && col === 4,
        isEnd:        row === 9 && col === 15,
        isWall:       false,
        isVisited:    false,
        isPath:       false,
        previousNode: null,
      });
    }
    grid.push(currentRow);
  }
  return grid;
};

const MazeVisualizer: React.FC = () => {
  const [grid, setGrid]               = useState<GridNode[][]>(createInitialGrid);
  const [mouseIsPressed, setMouse]    = useState(false);
  const [mode, setMode]               = useState<DrawingMode>('wall');
  const [algorithm, setAlgorithm]     = useState<'bfs' | 'dfs'>('bfs');
  const [isRunning, setIsRunning]     = useState(false);
  const [error, setError]             = useState<string | null>(null);
  const [statusMsg, setStatusMsg]     = useState<string | null>(null);

  // Use a ref so mouse handlers always see the latest grid without re-registering
  const gridRef = useRef(grid);
  useEffect(() => { gridRef.current = grid; }, [grid]);

  const isRunningRef = useRef(isRunning);
  useEffect(() => { isRunningRef.current = isRunning; }, [isRunning]);

  const modeRef = useRef(mode);
  useEffect(() => { modeRef.current = mode; }, [mode]);

  // ── Grid helpers ──────────────────────────────────────
  const findNode = (pred: (n: GridNode) => boolean): GridNode | null => {
    for (const row of gridRef.current)
      for (const node of row)
        if (pred(node)) return node;
    return null;
  };

  const applyCell = useCallback((row: number, col: number) => {
    const currentGrid = gridRef.current;
    const node = currentGrid[row][col];
    const m = modeRef.current;

    setGrid(prev => {
      const next = prev.map(r => r.slice());
      if (m === 'wall') {
        if (!node.isStart && !node.isEnd)
          next[row][col] = { ...node, isWall: !node.isWall };
      } else if (m === 'start') {
        const old = findNode(n => n.isStart);
        if (old) next[old.row][old.col] = { ...prev[old.row][old.col], isStart: false };
        next[row][col] = { ...prev[row][col], isStart: true, isEnd: false, isWall: false };
      } else if (m === 'end') {
        const old = findNode(n => n.isEnd);
        if (old) next[old.row][old.col] = { ...prev[old.row][old.col], isEnd: false };
        next[row][col] = { ...prev[row][col], isEnd: true, isStart: false, isWall: false };
      }
      return next;
    });
  }, []);

  // ── Mouse handlers ────────────────────────────────────
  const handleMouseDown = useCallback((row: number, col: number) => {
    if (isRunningRef.current) return;
    setMouse(true);
    applyCell(row, col);
  }, [applyCell]);

  const handleMouseEnter = useCallback((row: number, col: number) => {
    if (!mouseIsPressed || isRunningRef.current) return;
    applyCell(row, col);
  }, [mouseIsPressed, applyCell]);

  const handleMouseUp = useCallback(() => setMouse(false), []);

  // ── Clear helpers ─────────────────────────────────────
  const clearPath = useCallback(() => {
    if (isRunningRef.current) return;
    setError(null);
    setStatusMsg(null);
    setGrid(prev =>
      prev.map(row =>
        row.map(node => ({ ...node, isVisited: false, isPath: false, previousNode: null }))
      )
    );
  }, []);

  const clearGrid = useCallback(() => {
    if (isRunningRef.current) return;
    setError(null);
    setStatusMsg(null);
    setGrid(createInitialGrid());
  }, []);

  // ── Animation ─────────────────────────────────────────
  const animateVisited = (visitedCoords: number[][]): Promise<void> =>
    new Promise(resolve => {
      let i = 0;
      const step = () => {
        if (i >= visitedCoords.length) { resolve(); return; }
        const [r, c] = visitedCoords[i++];
        setGrid(prev => {
          const next = prev.map(row => row.slice());
          if (!next[r][c].isStart && !next[r][c].isEnd)
            next[r][c] = { ...next[r][c], isVisited: true };
          return next;
        });
        setTimeout(step, 12);
      };
      step();
    });

  const animatePath = (pathCoords: number[][]): Promise<void> =>
    new Promise(resolve => {
      let i = 0;
      const step = () => {
        if (i >= pathCoords.length) { resolve(); return; }
        const [r, c] = pathCoords[i++];
        setGrid(prev => {
          const next = prev.map(row => row.slice());
          if (!next[r][c].isStart && !next[r][c].isEnd)
            next[r][c] = { ...next[r][c], isPath: true };
          return next;
        });
        setTimeout(step, 30);
      };
      step();
    });

  // ── Solve ─────────────────────────────────────────────
  const solveMaze = async () => {
    if (isRunning) return;

    // Reset visual state first
    setError(null);
    setStatusMsg(null);
    setGrid(prev =>
      prev.map(row =>
        row.map(node => ({ ...node, isVisited: false, isPath: false, previousNode: null }))
      )
    );

    const currentGrid = gridRef.current;
    const startNode = currentGrid.flat().find(n => n.isStart) ?? null;
    const endNode   = currentGrid.flat().find(n => n.isEnd)   ?? null;

    if (!startNode) { setError('Start node is missing. Please place a Start node.'); return; }
    if (!endNode)   { setError('End node is missing. Please place an End node.');   return; }

    setIsRunning(true);

    const mazeArray = currentGrid.map(row => row.map(node => (node.isWall ? 1 : 0)));

    const payload: MazeRequest = {
      maze:      mazeArray,
      start:     [startNode.row, startNode.col],
      end:       [endNode.row,   endNode.col],
      algorithm,
    };

    try {
      // Uses Vite proxy — calls /solve (same origin) → backend :8080
      const response = await axios.post<MazeResponse>('/solve', payload);
      const { path, message } = response.data;

      if (!path || path.length === 0) {
        setError(message || 'No valid path exists between Start and End nodes.');
        setIsRunning(false);
        return;
      }

      // Animate visited nodes then final path
      // Build visited list from BFS/DFS order (exclude start/end for cleaner look)
      await animatePath(path);
      setStatusMsg(message);
    } catch (err: unknown) {
      let msg = 'Failed to connect to the backend. Is the Python server running?';
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 500 || err.code === 'ERR_NETWORK') {
          msg = '⚠️ Cannot reach the Python backend. Open a terminal and run: cd backend && python main.py';
        } else {
          msg = err.response?.data?.message ?? err.message;
        }
      }
      setError(msg);
    } finally {
      setIsRunning(false);
    }
  };

  // ── Render ────────────────────────────────────────────
  return (
    <div className="flex flex-col items-center w-full max-w-5xl mx-auto" onMouseLeave={handleMouseUp}>

      {/* Control Panel */}
      <div className="w-full bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-col lg:flex-row items-center justify-between gap-4">

        {/* Drawing Modes */}
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-lg w-full lg:w-auto overflow-x-auto">
          {(['wall', 'start', 'end'] as DrawingMode[]).map(m => {
            const labels: Record<DrawingMode, string> = { wall: 'Draw Wall', start: 'Place Start', end: 'Place End' };
            const activeColour: Record<DrawingMode, string> = {
              wall:  'text-slate-900',
              start: 'text-green-600',
              end:   'text-red-600',
            };
            const Icon = m === 'wall' ? MousePointer2 : m === 'start' ? Flag : Target;
            return (
              <button
                key={m}
                onClick={() => setMode(m)}
                disabled={isRunning}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap disabled:opacity-50
                  ${mode === m ? `bg-white shadow-sm ${activeColour[m]}` : 'text-slate-600 hover:text-slate-900'}`}
              >
                <Icon className="w-4 h-4" /> {labels[m]}
              </button>
            );
          })}
        </div>

        {/* Algorithm & Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 w-full lg:w-auto">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
            <Settings2 className="w-4 h-4 text-slate-500" />
            <select
              value={algorithm}
              onChange={e => setAlgorithm(e.target.value as 'bfs' | 'dfs')}
              disabled={isRunning}
              className="bg-transparent text-sm font-medium text-slate-700 outline-none cursor-pointer disabled:opacity-50"
            >
              <option value="bfs">Breadth-First Search (BFS)</option>
              <option value="dfs">Depth-First Search (DFS)</option>
            </select>
          </div>

          <button
            onClick={solveMaze}
            disabled={isRunning}
            className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
          >
            {isRunning
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Solving…</>
              : <><Play className="w-4 h-4" /> Solve</>}
          </button>

          <div className="w-px h-8 bg-slate-200 hidden md:block mx-1" />

          <button onClick={clearPath} disabled={isRunning}
            className="flex items-center gap-2 px-4 py-2.5 text-slate-700 hover:bg-slate-100 rounded-lg text-sm font-medium transition-colors disabled:opacity-50">
            <RotateCcw className="w-4 h-4" /> Clear Path
          </button>
          <button onClick={clearGrid} disabled={isRunning}
            className="flex items-center gap-2 px-4 py-2.5 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium transition-colors disabled:opacity-50">
            <Trash2 className="w-4 h-4" /> Reset Grid
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="w-full mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-red-700 shadow-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Status */}
      {statusMsg && !error && (
        <div className="w-full mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 shadow-sm">
          <p className="text-sm font-medium">✅ {statusMsg}</p>
        </div>
      )}

      {/* Grid */}
      <div className="w-full max-w-2xl aspect-square bg-slate-100 border border-slate-200 shadow-sm rounded-xl overflow-hidden p-2">
        <div
          className="w-full h-full grid gap-px bg-slate-200"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
        >
          {grid.map((row, rIdx) =>
            row.map((node, cIdx) => (
              <Node
                key={`${rIdx}-${cIdx}`}
                row={node.row}
                col={node.col}
                isStart={node.isStart}
                isEnd={node.isEnd}
                isWall={node.isWall}
                isVisited={node.isVisited}
                isPath={node.isPath}
                onMouseDown={handleMouseDown}
                onMouseEnter={handleMouseEnter}
                onMouseUp={handleMouseUp}
              />
            ))
          )}
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400">
        Click or drag on the grid to draw walls • Switch modes above to move Start / End nodes
      </p>
    </div>
  );
};

export default MazeVisualizer;
