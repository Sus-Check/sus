'use client';

import { calculateScore } from '@sus/core';
import { ButtonLink } from '@/components/button';
import { Box } from '@/components/box';
import { DetailList } from '@/components/detail-list';
import { Notice } from '@/components/notice';
import { Page, Section } from '@/components/page';
import { ScoreMeter } from '@/components/score';
import { TextLink } from '@/components/text-link';
import type { TokenReports } from '@/data/reports';
import { ClaimList } from './claim-list';
import { FindingList } from './finding-list';
import { HistoryList } from './history-list';
import { ReportHeader } from './report-header';
import { UnflaggedChecks } from './unflagged-checks';
import { useCurrentReport } from './use-current-report';

export function TokenReport({ reports }: { reports: TokenReports }) {
  const { report, openRequest, isPublished } = useCurrentReport(reports);

  if (!isPublished) {
    return (
      <Page
        title="No report yet"
        description="Nobody has scanned this contract. A quick scan is free and takes less than a minute."
      >
        <ButtonLink href={`/scan/${report.address}`}>Scan this contract</ButtonLink>
      </Page>
    );
  }

  return (
    <article className="py-6">
      <ReportHeader report={report} openRequest={openRequest} />

      {report.staleReason && (
        <div className="mt-8">
          <Notice
            title="This report is out of date"
            action={<ButtonLink href={`/scan/${report.address}`}>Scan again</ButtonLink>}
          >
            {report.staleReason}
          </Notice>
        </div>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-[3fr_2fr] lg:gap-16">
        <section aria-label="SUS Score">
          <ScoreMeter score={calculateScore(report)} />
          <p className="mt-4">
            Higher means more suspicious.{' '}
            <TextLink href="/methodology">See how the score works</TextLink>
          </p>
        </section>
        <Box title="Contract facts">
          <DetailList details={report.facts} />
        </Box>
      </div>

      <div className="mt-16 space-y-16">
        <Section
          title="Findings"
          action={
            <TextLink href={`/submit?address=${report.address}`}>
              Submit a finding
            </TextLink>
          }
        >
          <FindingList address={report.address} findings={report.findings} />
          <UnflaggedChecks report={report} />
        </Section>
        <Section title="Larp check">
          <ClaimList claims={report.claims} />
        </Section>
        <Section title="History">
          <HistoryList events={report.history} />
        </Section>
      </div>
    </article>
  );
}
