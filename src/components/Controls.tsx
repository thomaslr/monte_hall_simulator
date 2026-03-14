import React, { useState } from 'react';

interface ControlsProps {
  onRunSimulation: (runs: number) => void;
  onStopSimulation: () => void;
  isRunning: boolean;
  isVisualDemo: boolean;
}

export const Controls: React.FC<ControlsProps> = ({ onRunSimulation, onStopSimulation, isRunning, isVisualDemo }) => {
  const [runs, setRuns] = useState<number>(1000000);

  const isInputDisabled = isRunning || isVisualDemo;
  const isActive = isRunning || isVisualDemo;
  const isTurbo = runs > 1000; // Updated threshold for turbo

  return (
    <div className="w-full max-w-lg mx-auto bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl mb-8">
      <h3 className="text-xl font-bold mb-4 text-center text-slate-200">Simulation Controls</h3>
      <div className="flex flex-col gap-4">
        <div>
          <label className="block text-sm text-slate-400 mb-2">
            Number of Simulations (≤ 1000 for Visual Demo, &gt; 1000 for Turbo Warp Speed)
          </label>
          <input 
            type="number" 
            min="1"
            max="10000000000"
            value={runs}
            onChange={(e) => setRuns(parseInt(e.target.value) || 0)}
            className="w-full bg-slate-900 border border-slate-600 rounded px-4 py-2 text-white font-mono"
            disabled={isInputDisabled}
          />
        </div>
        <button
          onClick={() => isActive ? onStopSimulation() : onRunSimulation(runs)}
          className={`w-full py-3 font-bold rounded shadow-lg transition-all ${
            isActive
              ? 'bg-red-600 hover:bg-red-500 text-white active:scale-95 border border-red-400 animate-pulse'
              : isTurbo
                ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white hover:opacity-90 active:scale-95'
                : 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white hover:opacity-90 active:scale-95'
          }`}
        >
          {isActive ? 'Stop Simulation 🛑' : isTurbo ? 'Start Turbo Warp Speed ⚡' : 'Start Visual Demo 👁️'}
        </button>
      </div>
    </div>
  );
};
