import type { Metadata } from 'next';
import { ButtonLink } from '@/components/button';
import { Page } from '@/components/page';
import { listPublicRequests } from '@/data/requests';
import { RequestQueue } from '@/features/requests/request-queue';
import { PAGE_OPENERS } from '@/features/layout/pages';

export const metadata: Metadata = { title: 'Audit queue' };

export default async function QueuePage() {
  const publicRequests = await listPublicRequests();

  return (
    <Page
      {...PAGE_OPENERS.queue}
      action={<ButtonLink href="/request">Request deep audit</ButtonLink>}
    >
      <RequestQueue publicRequests={publicRequests} />
    </Page>
  );
}
