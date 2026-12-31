import type { Claim } from '@sus/core';
import { ClaimBadge } from '@/components/badge';

/** Sets what the project says beside what its contract shows. */
export function ClaimList({ claims }: { claims: Claim[] }) {
  if (claims.length === 0) {
    return (
      <p className="border-t-[3px] border-b border-t-ink border-b-rule py-5">
        Project claims are checked during a deep audit.
      </p>
    );
  }

  return (
    <ul className="space-y-4">
      {claims.map((claim) => (
        <li
          key={claim.id}
          data-print="box"
          className="grid border border-ink md:grid-cols-2"
        >
          <div className="p-4">
            <p className="label mb-2">The project says</p>
            <p className="headline text-3xl">“{claim.statement}”</p>
          </div>
          <div className="border-t border-dashed border-ink p-4 md:border-t-0 md:border-l">
            <div className="mb-2 flex flex-wrap justify-between gap-x-4 gap-y-2">
              <p className="label">We found</p>
              <ClaimBadge status={claim.status} />
            </div>
            <p>{claim.explanation}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
