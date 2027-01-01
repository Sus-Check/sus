import {
  calculateScore,
  getLarpVerdict,
  getScoreLabel,
  MAX_SCORE,
  VERDICT_MEANINGS,
  type Report,
} from '@sus/core';
import { PlateTag, VerdictBadge } from '@/components/badge';
import { CopyButton } from '@/components/copy-button';
import { AddressLink } from '@/components/explorer-link';
import { formatDate } from '@/components/format';
import { SCORE_COLORS } from '@/components/tone';
import type { AuditRequestEntry } from '@/data/requests';
import { ReportActions } from './report-actions';
import { ReportAnswer } from './report-answer';

interface ReportHeaderProps {
  report: Report;
  openRequest?: AuditRequestEntry;
}

/** What the report means, why, and what to do next. */
export function ReportHeader({ report, openRequest }: ReportHeaderProps) {
  const auditName = report.depth === 'deep' ? 'Deep audit' : 'Quick scan';

  return (
    <header className="grid border-[3px] border-ink md:grid-cols-[1fr_auto] md:grid-rows-[auto_1fr]">
      <div className="min-w-0 p-4 md:pb-6 lg:px-6 lg:pt-6">
        <h1 className="headline registers print-in text-[clamp(3.25rem,6vw,5.5rem)] leading-[0.88] break-words">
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
      <ScoreSlab report={report} />
      <div className="min-w-0 space-y-6 p-4 md:pt-0 lg:px-6 lg:pb-6">
        <ReportAnswer report={report} />
        <ReportActions report={report} openRequest={openRequest} />
      </div>
    </header>
  );
}

function ScoreSlab({ report }: { report: Report }) {
  const score = calculateScore(report);
  const label = getScoreLabel(score);
  const verdict = getLarpVerdict(report.claims);

  return (
    <div className="grid grid-cols-2 content-start gap-6 bg-ink p-4 text-paper md:col-start-2 md:row-span-2 md:row-start-1 md:w-64 md:grid-cols-1 lg:p-6">
      <div>
        <p className="label">SUS Score</p>
        <p className="headline mt-2 text-8xl leading-[0.8] lg:text-[8.5rem]">{score}</p>
        <p className="agate mt-3 mb-4">Out of {MAX_SCORE}. Higher is more suspicious.</p>
        <PlateTag color={SCORE_COLORS[label]}>{label}</PlateTag>
      </div>
      <div className="border-paper/40 md:border-t md:pt-5">
        <p className="label mb-3">Larp check</p>
        <VerdictBadge verdict={verdict} />
        <p className="agate mt-3">
          Does the project do what it says?{' '}
          {verdict ? VERDICT_MEANINGS[verdict] : 'A deep audit checks this.'}
        </p>
      </div>
    </div>
  );
}
