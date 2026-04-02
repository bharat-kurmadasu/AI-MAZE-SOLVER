import React from 'react';

interface NodeProps {
  row: number;
  col: number;
  isStart: boolean;
  isEnd: boolean;
  isWall: boolean;
  isVisited: boolean;
  isPath: boolean;
  onMouseDown: (row: number, col: number) => void;
  onMouseEnter: (row: number, col: number) => void;
  onMouseUp: () => void;
}

const Node: React.FC<NodeProps> = React.memo(({
  row, col, isStart, isEnd, isWall, isVisited, isPath,
  onMouseDown, onMouseEnter, onMouseUp,
}) => {
  let bgClass = 'bg-white';

  if (isStart)        bgClass = 'bg-green-500 scale-110 z-10 shadow-md rounded-sm';
  else if (isEnd)     bgClass = 'bg-red-500 scale-110 z-10 shadow-md rounded-sm';
  else if (isPath)    bgClass = 'bg-yellow-400 scale-105 rounded-sm shadow-sm z-0';
  else if (isVisited) bgClass = 'bg-cyan-300 rounded-sm z-0';
  else if (isWall)    bgClass = 'bg-slate-800 scale-105 rounded-sm shadow-sm z-0';

  return (
    <div
      id={`node-${row}-${col}`}
      className={`w-full h-full border border-slate-200 cursor-pointer transition-all duration-150 ease-in-out ${bgClass}`}
      onMouseDown={() => onMouseDown(row, col)}
      onMouseEnter={() => onMouseEnter(row, col)}
      onMouseUp={onMouseUp}
      onDragStart={(e) => e.preventDefault()}
    />
  );
});

export default Node;
