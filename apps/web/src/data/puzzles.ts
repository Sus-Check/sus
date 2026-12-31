import { PUZZLES } from '@/mocks/puzzles';

export interface Puzzle {
  id: string;
  lines: string[];
  /** Position of the line that harms holders. */
  answer: number;
  explanation: string;
}

export async function listPuzzles(): Promise<Puzzle[]> {
  return PUZZLES;
}
