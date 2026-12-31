import {
  calculateScore,
  getLarpVerdict,
  getScoreLabel,
  MAX_SCORE,
  type Report,
} from '@sus/core';
import { PlateTag, VerdictBadge } from '@/components/badge';
import { ButtonLink } from '@/components/button';
import { CopyButton } from '@/components/copy-button';
import { AddressLink } from '@/components/explorer-link';
import { formatDate } from '@/components/format';
import { SCORE_COLORS } from '@/components/tone';
import type { AuditRequestEntry } from '@/data/requests';
import { ShareActions } from './share-actions';

interface ReportHeaderProps {
  report: Report;
  openRequest?: AuditRequestEntry;
}

export function ReportHeader({ report, openRequest }: ReportHeaderProps) {
  const auditName = report.depth === 'deep' ? 'Deep audit' : 'Quick scan';

  return (
    <header className="grid border-[3px] border-ink md:grid-cols-[1fr_auto]">
      <div className="flex min-w-0 flex-col justify-between gap-6 p-4 lg:p-6">
        <div>
          <h1 className="headline registers print-in text-[clamp(4rem,9vw,8.5rem)] leading-[0.88] break-words">
            {report.name}
          </h1>
          <div className="agate mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <b className="font-mono">{report.symbol}</b>
            <AddressLink address={report.address} />
            <CopyButton value={report.address} label="Copy address" />
            <span>
              {auditName}, {formatDate(report.scannedAt)}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <AuditAction report={report} openRequest={openRequest} />
          <ShareActions report={report} />
        </div>
      </div>
      <ScoreSlab report={report} />
    </header>
  );
}

function ScoreSlab({ report }: { report: Report }) {
  const score = calculateScore(report);
  const label = getScoreLabel(score);

  return (
    <div className="flex min-w-64 items-end justify-between gap-6 bg-ink p-4 text-paper md:flex-col md:items-start lg:p-6">
      <div>
        <p className="label">SUS Score</p>
        <p className="headline mt-2 text-8xl leading-[0.8] lg:text-[11rem]">{score}</p>
        <p className="agate mt-3">out of {MAX_SCORE}</p>
      </div>
      <div className="flex flex-col gap-2">
        <PlateTag color={SCORE_COLORS[label]}>{label}</PlateTag>
        <VerdictBadge verdict={getLarpVerdict(report.claims)} />
      </div>
    </div>
  );
}

function AuditAction({ report, openRequest }: ReportHeaderProps) {
  if (openRequest) {
    return <ButtonLink href={`/queue/${openRequest.id}`}>View audit progress</ButtonLink>;
  }

  const label = report.depth === 'deep' ? 'Request new audit' : 'Request deep audit';

  return <ButtonLink href={`/request?address=${report.address}`}>{label}</ButtonLink>;
}
