import { Page } from '@/components/page';
import { listTokens } from '@/data/reports';
import { PAGE_OPENERS } from '@/features/layout/pages';
import { Leaderboard } from '@/features/tokens/leaderboard';

export async function LeaderboardPage() {
  return (
    <Page {...PAGE_OPENERS.leaderboard}>
      <Leaderboard tokens={await listTokens()} />
    </Page>
  );
}
