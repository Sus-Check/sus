import type { Claim } from './report.ts';

export type LarpVerdict = 'REAL' | 'PARTIAL' | 'LARP';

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
