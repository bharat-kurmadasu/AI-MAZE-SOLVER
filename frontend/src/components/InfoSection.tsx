import React from 'react';
import { Map, Route, Layers } from 'lucide-react';

const InfoSection: React.FC = () => {
  return (
    <div className="w-full max-w-5xl mx-auto mt-12 space-y-8 text-slate-800 pb-12">

      {/* Legend */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Map className="w-5 h-5 text-indigo-500" /> Color Legend
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="flex items-center gap-2"><div className="w-5 h-5 bg-green-500 rounded-sm shadow-sm"></div> <span className="text-sm">Start Node</span></div>
          <div className="flex items-center gap-2"><div className="w-5 h-5 bg-red-500 rounded-sm shadow-sm"></div> <span className="text-sm">End Node</span></div>
          <div className="flex items-center gap-2"><div className="w-5 h-5 bg-slate-800 rounded-sm shadow-sm"></div> <span className="text-sm">Wall (Obstacle)</span></div>
          <div className="flex items-center gap-2"><div className="w-5 h-5 bg-cyan-300 rounded-sm shadow-sm"></div> <span className="text-sm">Visited Node</span></div>
          <div className="flex items-center gap-2"><div className="w-5 h-5 bg-yellow-400 rounded-sm shadow-sm"></div> <span className="text-sm">Final Path</span></div>
        </div>
      </section>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Graph Theory */}
        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-500" /> Graph Theory Mapping
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed mb-3">
            In computer science, a grid like the one above is treated as an <strong>unweighted graph</strong>.
          </p>
          <ul className="text-sm text-slate-600 list-disc pl-5 space-y-2">
            <li><strong>Nodes (Vertices):</strong> Every single cell in the 20×20 grid is a node.</li>
            <li><strong>Edges:</strong> Connections between adjacent cells (Up, Down, Left, Right). Diagonal movements are not permitted.</li>
            <li><strong>Weights:</strong> Moving to any adjacent cell costs exactly 1 step — the graph is unweighted.</li>
          </ul>
        </section>

        {/* Algorithm Comparison */}
        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <Route className="w-5 h-5 text-indigo-500" /> BFS vs DFS Comparison
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-600">
              <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                <tr>
                  <th className="px-4 py-2 rounded-tl-lg">Feature</th>
                  <th className="px-4 py-2">BFS</th>
                  <th className="px-4 py-2 rounded-tr-lg">DFS</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="px-4 py-2 font-medium text-slate-900">Data Structure</td>
                  <td className="px-4 py-2 text-indigo-600 font-medium">Queue (FIFO)</td>
                  <td className="px-4 py-2 text-indigo-600 font-medium">Stack (LIFO)</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="px-4 py-2 font-medium text-slate-900">Shortest Path?</td>
                  <td className="px-4 py-2 text-green-600 font-medium">✅ Guaranteed</td>
                  <td className="px-4 py-2 text-red-500 font-medium">❌ Not Guaranteed</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-medium text-slate-900">Exploration</td>
                  <td className="px-4 py-2">Level-by-level (radiates outward)</td>
                  <td className="px-4 py-2">Deep traversal (goes far first)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

export default InfoSection;
