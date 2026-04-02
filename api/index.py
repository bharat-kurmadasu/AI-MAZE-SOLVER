"""
AI Maze Solver — Python Backend
Runs on http://localhost:8080

Endpoints:
  POST /solve   — solve the maze with BFS or DFS
  GET  /health  — health check
"""

from http.server import BaseHTTPRequestHandler, HTTPServer
from collections import deque
import json


# ──────────────────────────────────────────────────────────
#  Algorithms
# ──────────────────────────────────────────────────────────

def bfs(maze, start, end):
    """Breadth-First Search — always finds the shortest path."""
    rows, cols = len(maze), len(maze[0])
    sr, sc = start
    er, ec = end

    visited = [[False] * cols for _ in range(rows)]
    parent  = [[None]  * cols for _ in range(rows)]

    queue = deque([(sr, sc)])
    visited[sr][sc] = True

    for dr, dc in [(-1,0),(1,0),(0,-1),(0,1)]:  # up down left right
        pass  # directions defined below

    directions = [(-1, 0), (1, 0), (0, -1), (0, 1)]

    while queue:
        r, c = queue.popleft()
        if r == er and c == ec:
            return _build_path(parent, start, end)
        for dr, dc in directions:
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and not visited[nr][nc] and maze[nr][nc] == 0:
                visited[nr][nc] = True
                parent[nr][nc] = (r, c)
                queue.append((nr, nc))
    return []


def dfs(maze, start, end):
    """Depth-First Search — finds a path (not necessarily shortest)."""
    rows, cols = len(maze), len(maze[0])
    sr, sc = start
    er, ec = end

    visited = [[False] * cols for _ in range(rows)]
    parent  = [[None]  * cols for _ in range(rows)]

    stack = [(sr, sc)]
    visited[sr][sc] = True

    directions = [(-1, 0), (1, 0), (0, -1), (0, 1)]

    while stack:
        r, c = stack.pop()
        if r == er and c == ec:
            return _build_path(parent, start, end)
        for dr, dc in directions:
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and not visited[nr][nc] and maze[nr][nc] == 0:
                visited[nr][nc] = True
                parent[nr][nc] = (r, c)
                stack.append((nr, nc))
    return []


def _build_path(parent, start, end):
    path = []
    cur = tuple(end)
    while cur is not None:
        path.append(list(cur))
        if list(cur) == list(start):
            break
        cur = parent[cur[0]][cur[1]]
    path.reverse()
    if path and path[0] == list(start):
        return path
    return []


# ──────────────────────────────────────────────────────────
#  HTTP Handler
# ──────────────────────────────────────────────────────────

class handler(BaseHTTPRequestHandler):

    def _cors(self):
        self.send_header("Access-Control-Allow-Origin",  "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self):
        if "/health" in self.path:
            self._json(200, {"status": "ok", "message": "Maze Solver API is running"})
        else:
            self._json(404, {"message": "Not found"})

    def do_POST(self):
        if "/solve" not in self.path:
            self._json(404, {"message": "Not found"})
            return

        length = int(self.headers.get("Content-Length", 0))
        try:
            body = json.loads(self.rfile.read(length))
        except Exception:
            self._json(400, {"message": "Invalid JSON body"})
            return

        maze      = body.get("maze")
        start     = body.get("start")
        end       = body.get("end")
        algorithm = str(body.get("algorithm", "bfs")).lower()

        # ── Validate ──────────────────────────────────────
        if maze is None or start is None or end is None:
            self._json(400, {"message": "Missing required fields: maze, start, end"})
            return

        if not (isinstance(maze, list) and len(maze) > 0 and isinstance(maze[0], list)):
            self._json(400, {"message": "'maze' must be a 2-D array"})
            return

        rows, cols = len(maze), len(maze[0])

        try:
            sr, sc = int(start[0]), int(start[1])
            er, ec = int(end[0]),   int(end[1])
        except (TypeError, IndexError, ValueError):
            self._json(400, {"message": "'start' and 'end' must be [row, col] pairs"})
            return

        if not (0 <= sr < rows and 0 <= sc < cols):
            self._json(400, {"message": "Start position is outside the maze"})
            return
        if not (0 <= er < rows and 0 <= ec < cols):
            self._json(400, {"message": "End position is outside the maze"})
            return
        if maze[sr][sc] == 1:
            self._json(400, {"message": "Start position is a wall"})
            return
        if maze[er][ec] == 1:
            self._json(400, {"message": "End position is a wall"})
            return

        # ── Run ───────────────────────────────────────────
        if algorithm == "bfs":
            path = bfs(maze, [sr, sc], [er, ec])
        elif algorithm == "dfs":
            path = dfs(maze, [sr, sc], [er, ec])
        else:
            self._json(400, {"message": f"Unknown algorithm '{algorithm}'. Use 'bfs' or 'dfs'."})
            return

        if path:
            self._json(200, {
                "path":    path,
                "message": f"Path found using {algorithm.upper()} ({len(path)} steps)",
            })
        else:
            self._json(200, {
                "path":    [],
                "message": "No valid path exists between Start and End nodes.",
            })

    def _json(self, status, data):
        body = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type",   "application/json")
        self.send_header("Content-Length", str(len(body)))
        self._cors()
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, fmt, *args):
        print(f"  {self.address_string()}  {fmt % args}")


# ──────────────────────────────────────────────────────────
#  Entry point
# ──────────────────────────────────────────────────────────

if __name__ == "__main__":
    import os
    HOST = "0.0.0.0"
    PORT = int(os.environ.get("PORT", 8080))
    server = HTTPServer((HOST, PORT), MazeHandler)
    print(f"\n🧩  AI Maze Solver API")
    print(f"    http://localhost:{PORT}/solve   ← POST (used by the app)")
    print(f"    http://localhost:{PORT}/health  ← GET  (health check)")
    print(f"    Press Ctrl+C to stop.\n")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n🛑  Server stopped.")
        server.server_close()
