import { useEffect, useRef, useState, useCallback } from 'react';
import type { DataPoint } from '../components/ConvergenceGraph';

export function useSimulationWorker() {
  const workersRef = useRef<Worker[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  
  const [stats, setStats] = useState({
    total: 0,
    switchWins: 0,
    stickWins: 0
  });
  
  const [history, setHistory] = useState<DataPoint[]>([]);

  useEffect(() => {
    // Determine cores available, use strictly n - 1 (minimum 1)
    const numCores = navigator.hardwareConcurrency || 4;
    const workersCount = Math.max(1, numCores - 1);
    
    // Instantiate our worker pool
    const workers = Array.from({ length: workersCount }).map(() => {
      return new Worker(new URL('../workers/simulation.worker.ts', import.meta.url), {
        type: 'module'
      });
    });
    
    workersRef.current = workers;
    
    return () => {
      workersRef.current.forEach((w: Worker) => w.terminate());
    };
  }, []);

  const runSimulation = useCallback((totalRuns: number) => {
    if (workersRef.current.length > 0 && !isRunning) {
      setIsRunning(true);
      setStats({ total: 0, switchWins: 0, stickWins: 0 });
      setHistory([]);
      
      const workers = workersRef.current;
      const workersCount = workers.length;
      
      // Calculate how to evenly divide the trials across all workers
      const runsPerWorker = Math.floor(totalRuns / workersCount);
      const remainder = totalRuns % workersCount;
      
      const currentStats = Array.from({ length: workersCount }).map(() => ({
        switchWins: 0, stickWins: 0, total: 0, done: false
      }));

      // Throttle UI updates to max 30 FPS (~33ms) so React remains completely responsive
      let lastUpdate = performance.now();

      workers.forEach((worker: Worker, index: number) => {
        // Any remainder trials are tacked onto the first few workers
        const runs = runsPerWorker + (index < remainder ? 1 : 0);
        
        if (runs === 0) {
          currentStats[index].done = true;
          return;
        }

        worker.onmessage = (e: MessageEvent) => {
          const { type, switchWins, stickWins, total } = e.data;
          
          if (type === 'progress' || type === 'done') {
            currentStats[index] = { switchWins, stickWins, total, done: type === 'done' };
            
            const now = performance.now();
            const allDone = currentStats.every(s => s.done);
            
            if (now - lastUpdate > 33 || allDone) {
              lastUpdate = now;
              
              const aggregated = currentStats.reduce((acc, curr) => ({
                switchWins: acc.switchWins + curr.switchWins,
                stickWins: acc.stickWins + curr.stickWins,
                total: acc.total + curr.total
              }), { switchWins: 0, stickWins: 0, total: 0 });
              
              setStats(aggregated);
              
              setHistory(prev => {
                const next = [...prev, {
                  total: aggregated.total,
                  switchPct: aggregated.total > 0 ? aggregated.switchWins / aggregated.total : 0,
                  stickPct: aggregated.total > 0 ? aggregated.stickWins / aggregated.total : 0
                }];
                if (next.length > 100) return next.slice(next.length - 100);
                return next;
              });
              
              if (allDone) {
                setIsRunning(false);
              }
            }
          }
        };

        // Command the worker to send progress reports strictly every 5 seconds.
        worker.postMessage({
          action: 'runBatches',
          payload: { totalRuns: runs, updateIntervalMs: 5000 }
        });
      });
    }
  }, [isRunning]);

  const stopSimulation = useCallback(() => {
    workersRef.current.forEach((w: Worker) => w.terminate());
    
    // Immediately respawn workers to be ready for the next usage
    const numCores = navigator.hardwareConcurrency || 4;
    const workersCount = Math.max(1, numCores - 1);
    workersRef.current = Array.from({ length: workersCount }).map(() => {
      return new Worker(new URL('../workers/simulation.worker.ts', import.meta.url), {
        type: 'module'
      });
    });
    
    setIsRunning(false);
  }, []);

  return {
    runSimulation,
    stopSimulation,
    isRunning,
    stats,
    history
  };
}
