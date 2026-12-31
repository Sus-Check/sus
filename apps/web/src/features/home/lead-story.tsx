import { getLarpVerdict, type Report } from '@sus/core';
import Link from 'next/link';
import { VerdictBadge } from '@/components/badge';
import { ScoreValue } from '@/components/score';
import { JumpLink } from '@/components/text-link';

interface LeadStoryProps {
  report: Report;
  score: number;
}

/** The most suspicious token, told through its first finding. */
export function LeadStory({ report, score }: LeadStoryProps) {
  const href = `/token/${report.address}`;
  const finding = report.findings[0];

  return (
    <article className="grid gap-x-6 gap-y-3 md:grid-cols-2">
      <div>
        <h2
          data-print="headline"
          className="headline registers misprints text-5xl lg:text-6xl"
        >
          <Link href={href}>
            {report.name}
            {finding && `: ${finding.title.toLowerCase()}`}
          </Link>
        </h2>
      </div>
      <div className="border-rule md:border-l md:pl-6">
        <div className="mb-3 flex flex-wrap items-center gap-x-6 gap-y-2">
          <ScoreValue score={score} />
          <VerdictBadge verdict={getLarpVerdict(report.claims)} />
        </div>
        {finding && (
          <p data-print="text" className="mb-3">
            {finding.explanation}
          </p>
        )}
        <JumpLink href={href}>Read the full report</JumpLink>
      </div>
    </article>
  );
}
