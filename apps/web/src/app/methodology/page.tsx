import {
  CHECKS,
  MAX_SCORE,
  SEVERITY_POINTS,
  VERDICT_POINTS,
  type LarpVerdict,
  type Severity,
} from '@sus/core';
import type { Metadata } from 'next';
import { SeverityBadge, VerdictBadge } from '@/components/badge';
import { DetailList } from '@/components/detail-list';
import { Page, Section } from '@/components/page';
import { ScoreScale } from '@/components/score';
import { Table, type Column } from '@/components/table';
import { PAGE_OPENERS } from '@/features/layout/pages';
import { PaperRoll } from '@/features/motion/paper-roll';

export const metadata: Metadata = { title: 'Methodology' };

const CHECK_COLUMNS: Column<(typeof CHECKS)[number]>[] = [
  {
    header: 'Check',
    render: (check) => <span className="headline text-2xl">{check.name}</span>,
  },
  { header: 'What we look at', render: (check) => check.description },
  {
    header: 'Runs in',
    isSecondary: true,
    render: (check) => (check.depth === 'quick' ? 'Quick scan' : 'Deep audit'),
  },
];

const GLOSSARY = [
  { label: 'REAL', value: 'Every checked claim is proven.' },
  { label: 'PARTIAL', value: 'At least one claim is unproven or contradicted.' },
  { label: 'LARP', value: 'Half or more of the claims are contradicted.' },
  { label: 'Out of date', value: 'The owner changed the contract after the scan.' },
];

const SEVERITIES = Object.keys(SEVERITY_POINTS) as Severity[];
const VERDICTS = Object.keys(VERDICT_POINTS) as LarpVerdict[];

export default function MethodologyPage() {
  const severityDetails = SEVERITIES.map((severity) => ({
    label: `${severity[0]?.toUpperCase()}${severity.slice(1)} finding`,
    value: (
      <PointValue points={SEVERITY_POINTS[severity]}>
        <SeverityBadge severity={severity} />
      </PointValue>
    ),
  }));

  const verdictDetails = VERDICTS.map((verdict) => ({
    label: `${verdict} larp verdict`,
    value: (
      <PointValue points={VERDICT_POINTS[verdict]}>
        <VerdictBadge verdict={verdict} />
      </PointValue>
    ),
  }));

  return (
    <Page {...PAGE_OPENERS.methodology}>
      <PaperRoll />
      <div className="space-y-16">
        <Section title="Score">
          <p data-print="text" className="mb-6 max-w-prose">
            Each finding adds points. The larp check can add more. The total stops at{' '}
            {MAX_SCORE}, and a higher score is more suspicious. Payment never changes it.
          </p>
          <ScoreScale />
          <div className="mt-10 grid gap-x-16 gap-y-8 md:grid-cols-2">
            <DetailList details={severityDetails} />
            <DetailList details={verdictDetails} />
          </div>
        </Section>
        <Section title="Checks">
          <Table
            caption="Checks"
            columns={CHECK_COLUMNS}
            rows={[...CHECKS]}
            getRowKey={(check) => check.id}
          />
        </Section>
        <Section title="Evidence">
          <p data-print="text" className="max-w-prose">
            Every finding points to a line of code, a transaction, or the contract data
            behind it. We discard automated findings that have no reference. When a check
            finds nothing, we say so. We never call a contract safe.
          </p>
        </Section>
        <Section title="Glossary">
          <DetailList details={GLOSSARY} />
        </Section>
      </div>
    </Page>
  );
}

interface PointValueProps {
  points: number;
  children: React.ReactNode;
}

function PointValue({ points, children }: PointValueProps) {
  return (
    <span className="flex items-center gap-4">
      {children}
      <span className="w-8 text-right">+{points}</span>
    </span>
  );
}
