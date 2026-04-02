# 🧩 AI Maze Solver

A full-stack pathfinding visualizer — React + TypeScript frontend, Python backend.

---

## Project Structure

```
ai_maze_solver/
├── backend/
│   └── main.py          ← Python API server (port 8080)
└── frontend/
    ├── src/
    │   ├── App.tsx
    │   ├── main.tsx
    │   ├── index.css
    │   ├── types.ts
    │   ├── components/
    │   │   ├── MazeVisualizer.tsx
    │   │   ├── Node.tsx
    │   │   └── InfoSection.tsx
    │   └── utils/
    │       └── algorithms.ts
    ├── index.html
    ├── package.json
    ├── vite.config.ts    ← proxies /solve → :8080
    ├── tailwind.config.js
    ├── postcss.config.js
    └── tsconfig.app.json
```

---

## Requirements

| Tool    | Version  |
|---------|----------|
| Python  | 3.10+    |
| Node.js | 18+      |
| npm     | 8+       |

---

## Quick Start

### 1 — Start the Python backend

```bash
cd backend
python main.py
```

You should see:
```
🧩  AI Maze Solver API
    http://localhost:8080/solve   ← POST
    http://localhost:8080/health  ← GET
```

### 2 — Start the frontend (new terminal)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5500** in your browser.

---

## How to use

| Action | How |
|--------|-----|
| Draw walls | Click or drag on the grid (default mode) |
| Move Start | Click "Place Start", then click a cell |
| Move End | Click "Place End", then click a cell |
| Choose algorithm | BFS (shortest path) or DFS |
| Solve | Click **Solve** |
| Clear path | Click **Clear Path** |
| Reset everything | Click **Reset Grid** |

---

## API

### `POST /solve`

```json
{
  "maze":      [[0,1,0,...], ...],
  "start":     [9, 4],
  "end":       [9, 15],
  "algorithm": "bfs"
}
```

**Response:**
```json
{
  "path":    [[9,4],[9,5],...,[9,15]],
  "message": "Path found using BFS (12 steps)"
}
```

### `GET /health`

Returns `{"status": "ok"}`.

---

## Algorithms

| Algorithm | Shortest path | Strategy       |
|-----------|---------------|----------------|
| BFS       | ✅ Yes        | Queue (FIFO)   |
| DFS       | ❌ No         | Stack (LIFO)   |
