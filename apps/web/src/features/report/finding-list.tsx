import { getCheck, type Address, type Finding } from '@sus/core';
import { SeverityBadge } from '@/components/badge';
import { EvidenceView } from './evidence-view';

interface FindingListProps {
  address: Address;
  findings: Finding[];
}

const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low'] as const;

function sortBySeverity(findings: Finding[]): Finding[] {
  return SEVERITY_ORDER.flatMap((severity) =>
    findings.filter((finding) => finding.severity === severity),
  );
}

export function FindingList({ address, findings }: FindingListProps) {
  if (findings.length === 0) {
    return (
      <p className="border-t-[3px] border-b border-t-ink border-b-rule py-5">
        No issues were found in these checks. This does not mean the contract is safe.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-rule border-t-[3px] border-b border-t-ink border-b-rule">
      {sortBySeverity(findings).map((finding) => (
        <li
          key={finding.id}
          className="grid gap-x-6 gap-y-3 py-5 md:grid-cols-[7.5rem_1fr_1fr]"
        >
          <div>
            <SeverityBadge severity={finding.severity} />
          </div>
          <div>
            <h3 data-print="headline" className="headline text-3xl">
              {finding.title}
            </h3>
            <p data-print="text" className="mt-2">
              {finding.explanation}
            </p>
            <p className="agate mt-2 text-soft">
              {getCheck(finding.checkId).name}
              {finding.source === 'auditor' && ', submitted by an auditor'}
            </p>
          </div>
          <EvidenceView address={address} evidence={finding.evidence} />
        </li>
      ))}
    </ul>
  );
}
