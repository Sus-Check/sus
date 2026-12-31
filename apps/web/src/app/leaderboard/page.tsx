import type { Metadata } from 'next';
import { LinkTabs } from '@/components/link-tabs';
import { Page } from '@/components/page';
import { listTokens } from '@/data/reports';
import { TokenTable } from '@/features/tokens/token-table';
import { PAGE_OPENERS } from '@/features/layout/pages';

export const metadata: Metadata = { title: 'Leaderboard' };

interface LeaderboardPageProps {
  searchParams: Promise<{ order?: string }>;
}

export default async function LeaderboardPage({ searchParams }: LeaderboardPageProps) {
  const { order } = await searchParams;
  const isCleanestFirst = order === 'cleanest';
  const tokens = await listTokens();

  const sorted = tokens.toSorted((first, second) =>
    isCleanestFirst ? first.score - second.score : second.score - first.score,
  );

  return (
    <Page {...PAGE_OPENERS.leaderboard}>
      <LinkTabs
        label="Order"
        tabs={[
          { label: 'Most SUS', href: '/leaderboard', isActive: !isCleanestFirst },
          {
            label: 'Cleanest',
            href: '/leaderboard?order=cleanest',
            isActive: isCleanestFirst,
          },
        ]}
      />
      <TokenTable caption="Tokens by SUS Score" tokens={sorted} />
    </Page>
  );
}
