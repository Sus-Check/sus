import type { Report } from '@sus/core';
import { ButtonLink } from '@/components/button';
import type { AuditRequestEntry } from '@/data/requests';
import { ShareActions } from './share-actions';

export const FINDINGS_ID = 'findings';

interface ReportActionsProps {
  report: Report;
  openRequest?: AuditRequestEntry;
}

interface NextStep {
  label: string;
  href: string;
}

/** The one step that helps the reader most with this report. */
function getNextStep({ report, openRequest }: ReportActionsProps): NextStep {
  if (openRequest) {
    return { label: 'View audit progress', href: `/queue/${openRequest.id}` };
  }

  if (report.staleReason) {
    return { label: 'Scan again', href: `/scan/${report.address}` };
  }

  if (report.depth === 'quick') {
    return { label: 'Request deep audit', href: `/request?address=${report.address}` };
  }

  const label = report.findings.length > 0 ? 'See the evidence' : 'See what we checked';
  return { label, href: `#${FINDINGS_ID}` };
}

export function ReportActions({ report, openRequest }: ReportActionsProps) {
  const nextStep = getNextStep({ report, openRequest });
  const canRequestAgain = report.depth === 'deep' && !openRequest;

  return (
    <div className="flex flex-wrap gap-2">
      <ButtonLink href={nextStep.href}>{nextStep.label}</ButtonLink>
      {canRequestAgain && (
        <ButtonLink href={`/request?address=${report.address}`} variant="secondary">
          Request new audit
        </ButtonLink>
      )}
      <ShareActions report={report} />
    </div>
  );
}
