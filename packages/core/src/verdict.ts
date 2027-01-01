import type { Claim } from './report.ts';

export type LarpVerdict = 'REAL' | 'PARTIAL' | 'LARP';

/** What each verdict says about the claims that were checked. */
export const VERDICT_MEANINGS: Record<LarpVerdict, string> = {
  REAL: 'Every checked claim is proven.',
  PARTIAL: 'At least one claim is unproven or contradicted.',
  LARP: 'Half or more of the claims are contradicted.',
};

/** Returns null when no claims were checked, which is the case for a quick scan. */
export function getLarpVerdict(claims: Claim[]): LarpVerdict | null {
  if (claims.length === 0) {
    return null;
  }

  const contradicted = claims.filter((claim) => claim.status === 'contradicted').length;
  const proven = claims.filter((claim) => claim.status === 'proven').length;

  if (contradicted * 2 >= claims.length) {
    return 'LARP';
  }

  return proven === claims.length ? 'REAL' : 'PARTIAL';
}
