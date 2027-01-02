'use client';

import { AddressLink, TransactionLink } from '@/components/explorer-link';
import { formatDate, formatTokenAmount } from '@/components/format';
import { Table, type Column } from '@/components/table';
import {
  createRequestEntry,
  createSubmissionEntries,
  type LedgerEntry,
  type LedgerType,
} from '@/data/ledger';
import { useSession } from '@/features/session/use-session';

const COLUMNS: Column<LedgerEntry>[] = [
  { header: 'Entry', render: (entry) => <b>{entry.description}</b> },
  {
    header: 'Amount',
    render: (entry) => (
      <span className="whitespace-nowrap font-bold">
        {formatTokenAmount(entry.amount)}
      </span>
    ),
  },
  {
    header: 'Transaction',
    render: (entry) => <TransactionLink hash={entry.hash} />,
  },
  {
    header: 'Wallet',
    isSecondary: true,
    render: (entry) => <AddressLink address={entry.wallet} />,
  },
  {
    header: 'Date',
    isSecondary: true,
    render: (entry) => (
      <time dateTime={entry.date} className="whitespace-nowrap">
        {formatDate(entry.date)}
      </time>
    ),
  },
];

interface LedgerTableProps {
  publicEntries: LedgerEntry[];
  type?: LedgerType;
}

export function LedgerTable({ publicEntries, type }: LedgerTableProps) {
  const { wallet, requests, submissions } = useSession();

  const entries = [
    ...requests.map((request) => createRequestEntry(request, wallet?.address)),
    ...submissions.flatMap((submission) =>
      createSubmissionEntries(submission, wallet?.address),
    ),
    ...publicEntries,
  ]
    .filter((entry) => !type || entry.type === type)
    .sort((first, second) => second.date.localeCompare(first.date));

  return (
    <Table
      caption="Public ledger"
      columns={COLUMNS}
      rows={entries}
      getRowKey={(entry) => entry.id}
    />
  );
}
