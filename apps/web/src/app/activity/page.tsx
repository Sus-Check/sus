import type { Metadata } from 'next';
import { Page } from '@/components/page';
import { ActivityView } from '@/features/activity/activity-view';

export const metadata: Metadata = { title: 'Your activity' };

export default function ActivityPage() {
  return (
    <Page title="Activity" style="outline" description="Your audits and findings">
      <ActivityView />
    </Page>
  );
}
