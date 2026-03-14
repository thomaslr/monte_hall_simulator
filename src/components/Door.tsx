import React from 'react';
import type { Door as DoorType } from '../lib/gameLogic';

interface DoorProps {
  door: DoorType;
  isSelected: boolean;
  isHostSelected: boolean;
  onClick: (id: number) => void;
  disabled: boolean;
}

export const Door: React.FC<DoorProps> = ({ door, isSelected, isHostSelected, onClick, disabled }) => {
  const { id, content, status } = door;
  const isOpen = status === 'open';

  return (
    <div
      onClick={() => !disabled && onClick(id)}
      className={`
        relative w-28 h-40 sm:w-32 sm:h-44 rounded-lg flex items-center justify-center text-3xl font-bold transition-all duration-300
        ${disabled ? 'cursor-not-allowed opacity-80' : 'cursor-pointer hover:-translate-y-2 hover:shadow-xl'}
        ${isSelected ? 'ring-4 ring-purple-500 shadow-purple-500/50' : 'ring-2 ring-slate-600'}
        ${isOpen ? 'bg-slate-800' : 'bg-slate-700 hover:bg-slate-600'}
      `}
    >
      <div className={`absolute top-2 left-2 text-sm text-slate-400 font-mono`}>Door {id}</div>
      <div className="absolute inset-0 flex items-center justify-center text-5xl">
        {!isOpen && !isSelected && '🚪'}
        {!isOpen && isSelected && '🤔'}
        {isOpen && content === 'goat' && '🐐'}
        {isOpen && content === 'car' && '🚗'}
      </div>
      {isHostSelected && (
        <div className="absolute -top-8 text-sm bg-red-500/20 text-red-300 px-2 py-1 rounded border border-red-500/30">
          Host Revealed
        </div>
      )}
    </div>
  );
};
