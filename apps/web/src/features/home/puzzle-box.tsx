'use client';

import { useState } from 'react';
import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { classNames } from '@/components/class-names';
import type { Puzzle } from '@/data/puzzles';

/** A small game: find the line that harms holders. */
export function PuzzleBox({ puzzles }: { puzzles: Puzzle[] }) {
  const [index, setIndex] = useState(0);
  const [misses, setMisses] = useState<number[]>([]);
  const [isSolved, setIsSolved] = useState(false);
  const puzzle = puzzles[index % puzzles.length];

  if (!puzzle) {
    return null;
  }

  function guess(line: number) {
    if (line === puzzle?.answer) {
      setIsSolved(true);
    } else {
      setMisses([...misses, line]);
    }
  }

  function openNext() {
    setIndex(index + 1);
    setMisses([]);
    setIsSolved(false);
  }

  return (
    <Box title="Puzzle · Find the bad line">
      <p className="mb-3">One line of this contract harms its holders. Mark it.</p>
      <ol key={puzzle.id} className="bg-shade py-2">
        {puzzle.lines.map((line, position) => (
          <li key={line}>
            <button
              type="button"
              disabled={isSolved || misses.includes(position)}
              onClick={() => guess(position)}
              className={classNames(
                'agate flex min-h-9 w-full items-center gap-3 px-3 text-left font-mono whitespace-pre-wrap',
                !isSolved && 'enabled:hover:bg-ink enabled:hover:text-paper',
                misses.includes(position) && 'puzzle-miss text-soft line-through',
                isSolved && position === puzzle.answer && 'puzzle-hit',
              )}
            >
              <span className="w-4 shrink-0 text-right opacity-60">{position + 1}</span>
              {line}
            </button>
          </li>
        ))}
      </ol>
      <div
        role="status"
        className="mt-3 flex min-h-16 items-center justify-between gap-4"
      >
        <p>
          {isSolved && puzzle.explanation}
          {!isSolved && misses.length > 0 && 'That line is fine. Try another one.'}
        </p>
        {isSolved && (
          <span className="stamped shrink-0">
            <Button variant="secondary" onClick={openNext}>
              Next puzzle
            </Button>
          </span>
        )}
      </div>
    </Box>
  );
}
