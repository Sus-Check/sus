import { getScoreLabel } from '@sus/core';
import Link from 'next/link';
import { classNames } from '@/components/class-names';
import { ScoreScale } from '@/components/score';
import { INK_FILLS, SCORE_COLORS } from '@/components/tone';
import type { TokenSummary } from '@/data/reports';
import { arrangeInLanes } from './arrange-in-lanes';

/** Scores near 100 place their label on the left to stay inside the chart. */
const RIGHT_EDGE_SCORE = 92;

export function ScoreDistribution({ tokens }: { tokens: TokenSummary[] }) {
  return (
    <div className="hidden md:block">
      <ul aria-label="Audited tokens by SUS Score" className="flex flex-col-reverse">
        {arrangeInLanes(tokens).map((lane) => (
          <li key={lane[0]?.address} className="relative h-7">
            {lane.map((token) => (
              <TokenMarker key={token.address} token={token} />
            ))}
          </li>
        ))}
      </ul>
      <ScoreScale />
    </div>
  );
}

function TokenMarker({ token }: { token: TokenSummary }) {
  const color = SCORE_COLORS[getScoreLabel(token.score)];
  const isAtEdge = token.score > RIGHT_EDGE_SCORE;

  return (
    <Link
      href={`/token/${token.address}`}
      aria-label={`${token.name}, SUS Score ${token.score}`}
      style={{ left: `${token.score}%` }}
      className={classNames(
        'agate absolute flex h-7 items-center gap-1.5 hover:underline',
        isAtEdge && '-translate-x-full flex-row-reverse',
      )}
    >
      <span aria-hidden className={classNames('size-3', INK_FILLS[color])} />
      <span className="font-bold">{token.symbol}</span>
    </Link>
  );
}
