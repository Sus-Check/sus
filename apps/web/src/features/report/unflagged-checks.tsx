import { CHECKS, type Report } from '@sus/core';

/** Lists checks that ran without a finding. It never calls the contract safe. */
export function UnflaggedChecks({ report }: { report: Report }) {
  const flaggedIds = new Set(report.findings.map((finding) => finding.checkId));
  const checks = CHECKS.filter(
    (check) =>
      !flaggedIds.has(check.id) && (check.depth === 'quick' || report.depth === 'deep'),
  );

  if (checks.length === 0) {
    return null;
  }

  return (
    <p className="mt-5 max-w-prose text-soft">
      <span className="font-bold text-ink">Nothing found in: </span>
      {checks.map((check) => check.name).join(', ')}.
    </p>
  );
}
