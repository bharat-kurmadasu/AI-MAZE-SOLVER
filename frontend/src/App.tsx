import React from 'react';
import { BrainCircuit } from 'lucide-react';
import MazeVisualizer from './components/MazeVisualizer';
import InfoSection from './components/InfoSection';

function App() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <BrainCircuit className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-tight">AI Maze Solver</h1>
              <p className="text-xs font-medium text-slate-500">Pathfinding Algorithm Visualizer</p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow py-8 px-4 sm:px-6 lg:px-8">
        <MazeVisualizer />
        <InfoSection />
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-slate-500">
            Built with React, TypeScript, Tailwind CSS &amp; Python.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
