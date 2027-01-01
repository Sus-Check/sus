import { ButtonLink } from '@/components/button';
import { formatTokenAmount } from '@/components/format';
import { Page, Section } from '@/components/page';
import { getLanePrice } from '@/data/pricing';
import { listPublicRequests } from '@/data/requests';
import { RequestQueue } from '@/features/requests/request-queue';
import { PAGE_OPENERS } from '@/features/layout/pages';

export async function QueuePage() {
  const publicRequests = await listPublicRequests();

  return (
    <Page
      {...PAGE_OPENERS.queue}
      action={
        <ButtonLink href="/request">
          Request deep audit, {formatTokenAmount(getLanePrice('standard'))}
        </ButtonLink>
      }
    >
      <Section title="Public queue">
        <RequestQueue publicRequests={publicRequests} />
      </Section>
    </Page>
  );
}
