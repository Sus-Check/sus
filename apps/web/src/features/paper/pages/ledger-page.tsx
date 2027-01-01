import { Page } from '@/components/page';
import { listPublicLedger } from '@/data/ledger';
import { PAGE_OPENERS } from '@/features/layout/pages';
import { Ledger } from '@/features/ledger/ledger';

export async function LedgerPage() {
  return (
    <Page {...PAGE_OPENERS.ledger}>
      <Ledger publicEntries={await listPublicLedger()} />
    </Page>
  );
}
