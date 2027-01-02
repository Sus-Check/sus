import { Box } from '@/components/box';
import { ScoreValue } from '@/components/score';
import type { TokenSummary } from '@/data/reports';
import { Halftone } from '@/features/halftone/halftone';
import { TokenLink } from '@/features/tokens/token-link';

export function VerySusBox({ tokens }: { tokens: TokenSummary[] }) {
  return (
    <Box
      title="Very SUS this week"
      isReversed
      picture={
        <Halftone
          scene="candle"
          color="yellow"
          isReversed
          className="aspect-[64/26] border-0"
        />
      }
    >
      {tokens.length > 0 ? (
        <ul className="divide-y divide-rule">
          {tokens.map((token) => (
            <li
              key={token.address}
              className="agate flex items-center justify-between gap-4 py-3 last:pb-0"
            >
              <TokenLink address={token.address} name={token.name} />
              <ScoreValue score={token.score} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="agate py-2 opacity-80">No Very SUS tokens recorded yet.</p>
      )}
    </Box>
  );
}
