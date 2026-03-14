import { useState, useRef } from 'react'
import { useGameEngine } from './hooks/useGameEngine'
import { useSimulationWorker } from './hooks/useSimulationWorker'
import { Door } from './components/Door'
import { Dashboard } from './components/Dashboard'
import { Controls } from './components/Controls'
import { ConvergenceGraph, type DataPoint } from './components/ConvergenceGraph'

function App() {
  const {
    doors,
    gameState,
    playerChoice,
    initialChoice,
    hostChoice,
    didWin,
    pickDoor,
    makeFinalChoice,
    resetGame,
  } = useGameEngine();

  const {
    runSimulation,
    stopSimulation,
    isRunning,
    stats,
    history
  } = useSimulationWorker();

  const [isVisualDemo, setIsVisualDemo] = useState(false);
  const visualDemoRef = useRef(false);
  const [demoStats, setDemoStats] = useState({ total: 0, switchWins: 0, stickWins: 0 });
  const [interactiveStats, setInteractiveStats] = useState({ total: 0, switchWins: 0, stickWins: 0 });
  const [demoHistory, setDemoHistory] = useState<DataPoint[]>([]);
  const [interactiveHistory, setInteractiveHistory] = useState<DataPoint[]>([]);
  const [activeMode, setActiveMode] = useState<'demo' | 'simulation' | 'interactive'>('interactive');

  const activeStats = activeMode === 'simulation' 
    ? stats 
    : activeMode === 'demo' 
      ? demoStats 
      : interactiveStats;

  const activeHistory = activeMode === 'simulation'
    ? history
    : activeMode === 'demo'
      ? demoHistory
      : interactiveHistory;

  const sleep = (ms: number) => new Promise(res => setTimeout(res, ms));

  // Visual Demo Logic - A self-contained simulation loop to animate the UI
  const runVisualDemo = async (runs: number) => {
    setIsVisualDemo(true);
    visualDemoRef.current = true;
    setDemoStats({ total: 0, switchWins: 0, stickWins: 0 });
    setDemoHistory([]);
    
    let currentSwitchWins = 0;
    let currentStickWins = 0;

    for (let i = 0; i < runs; i++) {
      if (!visualDemoRef.current) break;
      
      resetGame();
      // Exponential decay: starts slow, quickly accelerates to a blur.
      // e.g. delay = minDelay + (maxDelay - minDelay) * (decayFactor ^ i)
      const minDelay = 10;
      const maxDelay = 900;
      const decayFactor = 0.95; // Closer to 1 = slower acceleration, closer to 0 = instant lightspeed
      
      const delay = Math.max(minDelay, Math.floor(minDelay + (maxDelay - minDelay) * Math.pow(decayFactor, i)));
      
      await sleep(delay); 
      
      // 1. Initial Choice
      const initialChoice = Math.floor(Math.random() * 3) + 1;
      pickDoor(initialChoice);
      await sleep(delay);

      // We have to calculate the outcome manually here to update stats accurately because React state
      // (like `didWin` or `hostChoice`) isn't synchronously available inside this loop.
      const carIndex = doors.findIndex((d: any) => d.content === 'car') + 1;
      
      // Determine what the host *did* reveal
      let revealedDoor = -1;
      if (initialChoice === carIndex) {
        // We picked car, host revokes one of the two goats
        const goats = [1, 2, 3].filter(d => d !== initialChoice);
        revealedDoor = goats[Math.floor(Math.random() * 2)];
      } else {
        // We picked goat, host must reveal the other goat
        revealedDoor = [1, 2, 3].find(d => d !== initialChoice && d !== carIndex)!;
      }

      // 2. Final Choice (Algorithmically 50/50 switch vs stick just for visual diversity)
      const willSwitch = Math.random() > 0.5;
      const finalChoiceId = willSwitch 
        ? [1, 2, 3].find(d => d !== initialChoice && d !== revealedDoor)! 
        : initialChoice;
        
      makeFinalChoice(finalChoiceId);
      
      // Tally for our local dashboard
      const switchDoor = [1, 2, 3].find(d => d !== initialChoice && d !== revealedDoor)!;
      if (switchDoor === carIndex) currentSwitchWins++;
      if (initialChoice === carIndex) currentStickWins++;

      setDemoStats({ total: i + 1, switchWins: currentSwitchWins, stickWins: currentStickWins });
      setDemoHistory(prev => {
        const next = [...prev, {
          total: i + 1,
          switchPct: currentSwitchWins / (i + 1),
          stickPct: currentStickWins / (i + 1)
        }];
        if (next.length > 50) return next.slice(next.length - 50);
        return next;
      });
      // In hyperspeed, the visual updates themselves (react state setting, await sleep)
      // will naturally become the limiting factor for how fast the browser loops.
      await sleep(delay * 1.5);
    }
    setIsVisualDemo(false);
    visualDemoRef.current = false;
  }

  const handleStopSimulation = () => {
    stopSimulation();
    setIsVisualDemo(false);
    visualDemoRef.current = false;
  };

  const handleRunSimulation = (runs: number) => {
    if (runs > 1000) {
      setActiveMode('simulation');
      runSimulation(runs);
    } else {
      setActiveMode('demo');
      runVisualDemo(runs);
    }
  }

  const handleDoorClick = (id: number) => {
    if (gameState === 'playing') {
      setActiveMode('interactive');
      pickDoor(id);
    } else if (gameState === 'revealed') {
      makeFinalChoice(id);
      
      const didSwitch = id !== initialChoice;
      const willWin = doors.find((d: any) => d.id === id)?.content === 'car';
      
      setInteractiveStats((prev: any) => {
        const newTotal = prev.total + 1;
        const newSwitchWins = prev.switchWins + (didSwitch && willWin ? 1 : 0);
        const newStickWins = prev.stickWins + (!didSwitch && willWin ? 1 : 0);

        setInteractiveHistory((hPrev: DataPoint[]) => {
           const next = [...hPrev, {
             total: newTotal,
             switchPct: newTotal > 0 ? newSwitchWins / newTotal : 0,
             stickPct: newTotal > 0 ? newStickWins / newTotal : 0
           }];
           if (next.length > 50) return next.slice(next.length - 50);
           return next;
        });

        return {
          total: newTotal,
          switchWins: newSwitchWins,
          stickWins: newStickWins,
        };
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-900 text-white">
      <header className="mb-6 text-center mt-4">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
          Monty Hall Paradox
        </h1>
        <div className="max-w-3xl mx-auto px-4 flex items-center justify-center gap-2">
          <p className="text-lg text-slate-300 font-medium">
            Experience the counter-intuitive probability puzzle.
          </p>
          <div className="group relative flex items-center">
            <div className="w-5 h-5 rounded-full border-2 border-slate-400 flex items-center justify-center text-slate-400 text-xs font-bold cursor-help hover:border-purple-400 hover:text-purple-400 transition-colors">
              i
            </div>
            
            <div className="absolute top-8 left-1/2 -translate-x-1/2 w-72 p-4 bg-slate-800 border border-slate-600 rounded-lg shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[100] pointer-events-none">
              <div className="text-sm text-slate-300 leading-relaxed text-left">
                <span className="font-bold text-white mb-1 block">The Setup:</span>
                You're on a game show and choose one of three doors: one has a car, two have goats. 
                The host then reveals a goat behind an unchosen door.<br/><br/>
                <span className="font-bold text-white mb-1 block">The Question:</span>
                Should you stick with your original choice, or switch?<br/>
                Play the game to find out!
              </div>
              {/* Arrow */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-slate-800 border-l border-t border-slate-600 rotate-45"></div>
            </div>
          </div>
        </div>
      </header>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        
        {/* Left column: Manual Play & Graph */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex flex-col items-center border border-slate-700 rounded-2xl p-4 sm:p-6 bg-slate-800 shadow-2xl relative overflow-hidden">
            {isRunning && (
              <div className="absolute inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center">
                <div className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-purple-500 animate-pulse text-center p-4">
                  Hyperspace Active... 🚀
                  <div className="text-lg text-slate-300 mt-4 font-normal">Computing millions of universes...</div>
                </div>
              </div>
            )}
            
            <div className="text-2xl font-semibold mb-2 text-slate-300">
              Interactive Mode
            </div>
            
            <div className="h-10 flex items-center justify-center mb-6">
              {gameState === 'playing' && <p className="text-xl text-yellow-400 animate-pulse">Choose a door!</p>}
              {gameState === 'revealed' && <p className="text-xl text-blue-400 animate-pulse">Host revealed a goat! Will you Switch or Stick?</p>}
              {gameState === 'finished' && didWin && <p className="text-2xl text-green-400 font-bold">You won the Car! 🚗🎉</p>}
              {gameState === 'finished' && !didWin && <p className="text-2xl text-red-400 font-bold">You got a Goat! 🐐😭</p>}
            </div>

            <div className="flex gap-4 sm:gap-6 w-full justify-center mb-6">
              {doors.map((door) => (
                <Door
                  key={door.id}
                  door={door}
                  isSelected={playerChoice === door.id}
                  isHostSelected={hostChoice === door.id}
                  onClick={handleDoorClick}
                  disabled={gameState === 'finished' || door.status === 'open' || isVisualDemo || isRunning}
                />
              ))}
            </div>

            <div className="h-14 flex items-center justify-center gap-4">
              {gameState === 'finished' && !isVisualDemo && !isRunning && (
                <>
                  <button
                    onClick={resetGame}
                    className="px-8 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-full shadow-lg hover:shadow-purple-500/50 transition-all active:scale-95"
                  >
                    Play Again
                  </button>
                  <button
                    onClick={() => {
                      setInteractiveStats({ total: 0, switchWins: 0, stickWins: 0 });
                      setInteractiveHistory([]);
                      resetGame();
                    }}
                    className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-slate-300 font-bold rounded-full shadow-lg transition-all active:scale-95"
                    title="Reset Interactive Stats"
                  >
                    Reset Stats
                  </button>
                </>
              )}
            </div>
          </div>
          
          <div className="h-[180px]">
            <ConvergenceGraph data={activeHistory} />
          </div>
        </div>

        {/* Right column: Auto/Turbo Controls & Dashboard */}
        <div className="lg:col-span-5 flex flex-col">
          <Controls 
            onRunSimulation={handleRunSimulation} 
            onStopSimulation={handleStopSimulation}
            isRunning={isRunning} 
            isVisualDemo={isVisualDemo} 
          />
          <Dashboard {...activeStats} />
        </div>

      </div>
    </div>
  )
}

export default App
