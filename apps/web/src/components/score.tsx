import { getScoreLabel, MAX_SCORE, SCORE_BANDS } from '@sus/core';
import { PlateTag } from './badge';
import { classNames } from './class-names';
import { INK_FILLS, SCORE_COLORS } from './tone';

interface ScoreProps {
  score: number;
}

export function ScoreValue({ score }: ScoreProps) {
  const label = getScoreLabel(score);

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap">
      <span className="headline w-9 text-right text-2xl">{score}</span>
      <PlateTag color={SCORE_COLORS[label]}>{label}</PlateTag>
    </span>
  );
}

/** The 0 to 100 scale with its four bands, drawn to size. */
export function ScoreScale() {
  return (
    <div className="flex gap-0.5" aria-hidden>
      {SCORE_BANDS.map((band) => (
        <div
          key={band.label}
          className="min-w-0"
          style={{ flexGrow: band.max - band.min + 1, flexBasis: 0 }}
        >
          <div className={classNames('h-4', INK_FILLS[SCORE_COLORS[band.label]])} />
          <div className="label mt-1.5">{band.label}</div>
          <div className="agate text-soft">
            {band.min}–{band.max}
          </div>
        </div>
      ))}
    </div>
  );
}

/** The scale with a pointer at one score. */
export function ScoreMeter({ score }: ScoreProps) {
  return (
    <div className="relative pt-3">
      <span
        aria-hidden
        className="absolute top-0 h-8 w-1 -translate-x-1/2 bg-ink outline-2 outline-paper"
        style={{ left: `${(score / MAX_SCORE) * 100}%` }}
      />
      <ScoreScale />
    </div>
  );
}
