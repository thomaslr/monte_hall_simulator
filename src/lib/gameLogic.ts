export type DoorContent = 'goat' | 'car';
export type DoorStatus = 'closed' | 'open';

export interface Door {
  id: number;
  content: DoorContent;
  status: DoorStatus;
}

export function setupDoors(): Door[] {
  const carIndex = Math.floor(Math.random() * 3);
  return [0, 1, 2].map((i) => ({
    id: i + 1,
    content: i === carIndex ? 'car' : 'goat',
    status: 'closed',
  }));
}

export function hostReveal(doors: Door[], playerChoice: number): number {
  const availableToReveal = doors.filter(
    (d) => d.id !== playerChoice && d.content === 'goat'
  );
  
  const revealIndex = Math.floor(Math.random() * availableToReveal.length);
  return availableToReveal[revealIndex].id;
}

export function resolveGame(
  doors: Door[],
  finalChoice: number
): { win: boolean; doors: Door[] } {
  const win = doors.find((d) => d.id === finalChoice)?.content === 'car';
  const revealedDoors = doors.map((d) => ({ ...d, status: 'open' as DoorStatus }));
  return { win, doors: revealedDoors };
}
