import React from 'react';

interface DashboardProps {
  total: number;
  switchWins: number;
  stickWins: number;
}

export const Dashboard: React.FC<DashboardProps> = ({ total, switchWins, stickWins }) => {
  const switchRate = total > 0 ? ((switchWins / total) * 100).toFixed(2) : '0.00';
  const stickRate = total > 0 ? ((stickWins / total) * 100).toFixed(2) : '0.00';

  const formatCompact = (num: number) => {
    return new Intl.NumberFormat('en-US', { 
      notation: "compact", 
      maximumFractionDigits: 1 
    }).format(num);
  };

  return (
    <div className="w-full bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl mb-8">
      <h2 className="text-2xl font-bold mb-6 text-center text-slate-200">Simulation Statistics</h2>
      <div className="flex flex-col gap-4">
        <div className="text-center p-4 bg-slate-700/50 rounded-lg border border-slate-600 flex flex-col justify-center">
          <div className="text-sm text-slate-400 uppercase tracking-wider mb-2 font-semibold">Total Games</div>
          <div className="text-4xl xl:text-5xl font-mono text-white font-bold tracking-tight truncate" title={total.toLocaleString()}>{formatCompact(total)}</div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 bg-purple-900/30 rounded-lg border border-purple-800/50 relative overflow-hidden flex flex-col justify-center">
            <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-purple-500/20 to-transparent rounded-bl-full"></div>
            <div className="text-xs sm:text-sm text-purple-300 uppercase tracking-wider mb-2 font-semibold">Switch Wins</div>
            <div className="text-3xl xl:text-4xl font-mono text-purple-400 font-bold tracking-tight truncate">{switchRate}%</div>
            <div className="text-sm text-purple-400/80 mt-1 font-medium truncate" title={`${switchWins.toLocaleString()} wins`}>
              ({formatCompact(switchWins)} wins)
            </div>
          </div>
          
          <div className="text-center p-4 bg-blue-900/30 rounded-lg border border-blue-800/50 relative overflow-hidden flex flex-col justify-center">
            <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-blue-500/20 to-transparent rounded-bl-full"></div>
            <div className="text-xs sm:text-sm text-blue-300 uppercase tracking-wider mb-2 font-semibold">Stick Wins</div>
            <div className="text-3xl xl:text-4xl font-mono text-blue-400 font-bold tracking-tight truncate">{stickRate}%</div>
            <div className="text-sm text-blue-400/80 mt-1 font-medium truncate" title={`${stickWins.toLocaleString()} wins`}>
              ({formatCompact(stickWins)} wins)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
