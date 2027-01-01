'use client';

import { LinkTabs } from '@/components/link-tabs';
import type { TokenSummary } from '@/data/reports';
import { usePageParam } from '@/features/paper/use-page-param';
import { TokenTable } from './token-table';

/** Every token by SUS Score, in the order that the reader has chosen. */
export function Leaderboard({ tokens }: { tokens: TokenSummary[] }) {
  const isCleanestFirst = usePageParam('order') === 'cleanest';

  const sorted = tokens.toSorted((first, second) =>
    isCleanestFirst ? first.score - second.score : second.score - first.score,
  );

  return (
    <>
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
    </>
  );
}
