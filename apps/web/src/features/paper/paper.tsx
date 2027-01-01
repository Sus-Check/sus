import type { ComponentType } from 'react';
import { SITE_PAGES } from '@/features/layout/pages';
import { PagePrinting } from '@/features/motion/page-printing';
import { PaperPress } from '@/features/press/paper-press';
import { FrontPage } from './pages/front-page';
import { LeaderboardPage } from './pages/leaderboard-page';
import { LedgerPage } from './pages/ledger-page';
import { MethodologyPage } from './pages/methodology-page';
import { ProjectAuditPage } from './pages/project-audit-page';
import { QueuePage } from './pages/queue-page';
import { SubmitPage } from './pages/submit-page';
import { PaperPosition } from './paper-position';
import { PaperSection } from './paper-section';
import { StartPosition } from './start-position';

const PAGE_CONTENT: Record<string, ComponentType> = {
  '/': FrontPage,
  '/leaderboard': LeaderboardPage,
  '/queue': QueuePage,
  '/ledger': LedgerPage,
  '/submit': SubmitPage,
  '/project-audit': ProjectAuditPage,
  '/methodology': MethodologyPage,
};

/** All pages on one strip of paper, so the reader can scroll through them both ways. */
export function Paper() {
  return (
    <>
      <main>
        {SITE_PAGES.map(({ href }) => {
          const Content = PAGE_CONTENT[href];

          return (
            <PaperSection key={href} href={href}>
              {Content && <Content />}
            </PaperSection>
          );
        })}
      </main>
      <StartPosition />
      <PaperPosition />
      <PaperPress />
      <PagePrinting />
    </>
  );
}
