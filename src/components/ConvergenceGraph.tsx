import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';

export interface DataPoint {
  total: number;
  switchPct: number;
  stickPct: number;
}

interface ConvergenceGraphProps {
  data: DataPoint[];
}

export const ConvergenceGraph: React.FC<ConvergenceGraphProps> = ({ data }) => {
  // We want to format the X-axis numbers simply. If the data goes up to 10B, compact notation is great.
  const formatCompact = (num: number) => {
    return new Intl.NumberFormat('en-US', { notation: "compact", maximumFractionDigits: 1 }).format(num);
  };

  const formattedData = useMemo(() => {
    // If we only have 1 data point, recharts sometimes struggles or looks weird with lines.
    // We could artificially add a starting [0, 0] point, but better to just render what we have.
    // Return early if empty
    if (data.length === 0) return [];
    
    return data.map(d => ({
      ...d,
      switchPctNum: Number((d.switchPct * 100).toFixed(2)),
      stickPctNum: Number((d.stickPct * 100).toFixed(2))
    }));
  }, [data]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 border border-slate-700 p-3 rounded-lg shadow-xl text-sm">
          <p className="text-slate-300 mb-2 font-mono pb-2 border-b border-slate-700">
            Trials: {new Intl.NumberFormat().format(label)}
          </p>
          {payload.map((opt: any, idx: number) => (
            <p key={idx} style={{ color: opt.color }} className="font-bold">
              {opt.name}: {opt.value}%
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 sm:p-6 shadow-xl w-full h-full flex flex-col justify-center">
      <h3 className="text-sm sm:text-lg font-bold mb-4 text-center text-slate-200">
        Probability Convergence Over Time
      </h3>
      <div className="w-full h-full min-h-0 flex-1">
        {formattedData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={formattedData}
              margin={{ top: 5, right: 10, left: -5, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              
              <XAxis 
                dataKey="total" 
                tickFormatter={formatCompact} 
                stroke="#94a3b8" 
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                tickMargin={10}
                minTickGap={20}
                domain={['dataMin', 'dataMax']}
                type="number"
              />
              
              <YAxis 
                domain={[0, 100]} 
                stroke="#94a3b8" 
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                tickFormatter={(value) => `${value}%`}
                ticks={[0, 25, 50, 75, 100]}
              />
              
              <Tooltip content={<CustomTooltip />} />
              
              {/* Expected mathematical convergence lines */}
              <ReferenceLine y={66.67} stroke="#ec4899" strokeDasharray="3 3" opacity={0.5} />
              <ReferenceLine y={33.33} stroke="#06b6d4" strokeDasharray="3 3" opacity={0.5} />

              <Line
                name="Switch Strategy"
                type="monotone"
                dataKey="switchPctNum"
                stroke="#d946ef" // fuchsia-500
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 6, fill: "#d946ef", stroke: "#fff", strokeWidth: 2 }}
                isAnimationActive={false} // Disable animation for performance on high update rates
              />
              
              <Line
                name="Stick Strategy"
                type="monotone"
                dataKey="stickPctNum"
                stroke="#06b6d4" // cyan-500
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 6, fill: "#06b6d4", stroke: "#fff", strokeWidth: 2 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-500 italic">
            Waiting for simulation data...
          </div>
        )}
      </div>
    </div>
  );
};
