import type { Metadata } from 'next';
import { LinkTabs } from '@/components/link-tabs';
import { Page } from '@/components/page';
import { listPublicLedger, type LedgerType } from '@/data/ledger';
import { LedgerTable } from '@/features/ledger/ledger-table';
import { PAGE_OPENERS } from '@/features/layout/pages';

export const metadata: Metadata = { title: 'Ledger' };

const FILTERS: { label: string; type?: LedgerType }[] = [
  { label: 'All' },
  { label: 'Payments', type: 'payment' },
  { label: 'Bounties', type: 'bounty' },
  { label: 'Bonds', type: 'bond' },
];

interface LedgerPageProps {
  searchParams: Promise<{ type?: string }>;
}

export default async function LedgerPage({ searchParams }: LedgerPageProps) {
  const { type } = await searchParams;
  const activeFilter = FILTERS.find((filter) => filter.type === type);
  const entries = await listPublicLedger();

  const tabs = FILTERS.map((filter) => ({
    label: filter.label,
    href: filter.type ? `/ledger?type=${filter.type}` : '/ledger',
    isActive: filter === activeFilter,
  }));

  return (
    <Page {...PAGE_OPENERS.ledger}>
      <LinkTabs label="Entry type" tabs={tabs} />
      <LedgerTable publicEntries={entries} type={activeFilter?.type} />
    </Page>
  );
}
