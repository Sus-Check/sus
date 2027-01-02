import type { Claim } from '@sus/core';
import { Box } from '@/components/box';
import { Halftone } from '@/features/halftone/halftone';

export interface Correction {
  tokenName: string;
  claim: Claim;
}

/** Claims from projects that the contract contradicts. */
export function CorrectionsBox({ corrections }: { corrections: Correction[] }) {
  return (
    <Box
      title="Corrections"
      picture={
        <Halftone
          scene="pencil"
          color="cyan"
          className="aspect-[64/22] border-x-0 border-t-0"
        />
      }
    >
      {corrections.length > 0 ? (
        <ul className="divide-y divide-rule">
          {corrections.map(({ tokenName, claim }) => (
            <li key={`${tokenName}-${claim.id}`} className="py-2.5 first:pt-0 last:pb-0">
              <p className="label mb-1">{tokenName}</p>
              <p>
                <s className="decoration-link decoration-2">{claim.statement}.</s>{' '}
                {claim.explanation}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="agate text-soft">No contradicted project claims recorded yet.</p>
      )}
    </Box>
  );
}
