import { useState, useCallback, useRef } from 'react';
import { setupDoors, hostReveal, resolveGame } from '../lib/gameLogic';
import type { Door } from '../lib/gameLogic';

export type GameState = 'playing' | 'revealed' | 'finished';

export function useGameEngine() {
  const [doors, setDoorsState] = useState<Door[]>(setupDoors());
  const doorsRef = useRef(doors);
  const setDoors = useCallback((action: Door[] | ((prev: Door[]) => Door[])) => {
    setDoorsState(prev => {
      const next = typeof action === 'function' ? action(prev) : action;
      doorsRef.current = next;
      return next;
    });
  }, []);

  const [gameState, setGameStateState] = useState<GameState>('playing');
  const gameStateRef = useRef<GameState>('playing');
  const setGameState = useCallback((state: GameState) => {
    gameStateRef.current = state;
    setGameStateState(state);
  }, []);

  const [playerChoice, setPlayerChoice] = useState<number | null>(null);
  const [initialChoice, setInitialChoice] = useState<number | null>(null);
  const [hostChoice, setHostChoice] = useState<number | null>(null);
  const [didWin, setDidWin] = useState<boolean | null>(null);

  const resetGame = useCallback(() => {
    setDoors(setupDoors());
    setGameState('playing');
    setPlayerChoice(null);
    setInitialChoice(null);
    setHostChoice(null);
    setDidWin(null);
  }, []);

  const pickDoor = useCallback((doorId: number) => {
    if (gameStateRef.current !== 'playing') return;
    
    setPlayerChoice(doorId);
    setInitialChoice(doorId);
    
    // Host reveals a goat
    const revealedId = hostReveal(doorsRef.current, doorId);
    setHostChoice(revealedId);
    
    setDoors((prev: Door[]) => 
      prev.map((d: Door) => d.id === revealedId ? { ...d, status: 'open' } : d)
    );
    
    setGameState('revealed');
  }, [setDoors, setGameState]);

  const makeFinalChoice = useCallback((doorId: number) => {
    if (gameStateRef.current !== 'revealed') return;
    
    const { win, doors: newDoors } = resolveGame(doorsRef.current, doorId);
    setDidWin(win);
    setDoors(newDoors);
    setPlayerChoice(doorId); // update just in case they switched
    setGameState('finished');
  }, [setDoors, setGameState]);

  return {
    doors,
    gameState,
    playerChoice,
    initialChoice,
    hostChoice,
    didWin,
    pickDoor,
    makeFinalChoice,
    resetGame,
  };
}
