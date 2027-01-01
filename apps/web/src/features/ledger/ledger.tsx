'use client';

import { LinkTabs } from '@/components/link-tabs';
import type { LedgerEntry, LedgerType } from '@/data/ledger';
import { usePageParam } from '@/features/paper/use-page-param';
import { LedgerTable } from './ledger-table';

const FILTERS: { label: string; type?: LedgerType }[] = [
  { label: 'All' },
  { label: 'Payments', type: 'payment' },
  { label: 'Bounties', type: 'bounty' },
  { label: 'Bonds', type: 'bond' },
];

/** The public ledger, with a tab for each type of entry. */
export function Ledger({ publicEntries }: { publicEntries: LedgerEntry[] }) {
  const type = usePageParam('type');
  const activeFilter = FILTERS.find((filter) => filter.type === type) ?? FILTERS[0];

  const tabs = FILTERS.map((filter) => ({
    label: filter.label,
    href: filter.type ? `/ledger?type=${filter.type}` : '/ledger',
    isActive: filter === activeFilter,
  }));

  return (
    <>
      <LinkTabs label="Entry type" tabs={tabs} />
      <LedgerTable publicEntries={publicEntries} type={activeFilter?.type} />
    </>
  );
}
