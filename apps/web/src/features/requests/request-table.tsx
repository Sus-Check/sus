import { TransactionLink } from '@/components/explorer-link';
import { formatTokenAmount } from '@/components/format';
import { Table, type Column } from '@/components/table';
import { TextLink } from '@/components/text-link';
import type { AuditRequestEntry } from '@/data/requests';
import { TokenLink } from '@/features/tokens/token-link';
import { REQUEST_KIND_NAMES, REQUEST_STATUS_NAMES } from './request-status';

const COLUMNS: Column<AuditRequestEntry>[] = [
  {
    header: 'Request',
    render: (request) => (
      <TextLink href={`/queue/${request.id}`}>
        <span className="font-mono">{request.id}</span>
      </TextLink>
    ),
  },
  {
    header: 'Token',
    render: (request) => <TokenLink address={request.address} name={request.tokenName} />,
  },
  { header: 'Status', render: (request) => REQUEST_STATUS_NAMES[request.status] },
  {
    header: 'Type',
    isSecondary: true,
    render: (request) => (
      <>
        {REQUEST_KIND_NAMES[request.kind]}
        {request.lane === 'priority' && ', priority'}
      </>
    ),
  },
  {
    header: 'Paid',
    isSecondary: true,
    render: (request) => formatTokenAmount(request.amount),
  },
  {
    header: 'Transaction',
    isSecondary: true,
    render: (request) => <TransactionLink hash={request.hash} />,
  },
];

export function RequestTable({ requests }: { requests: AuditRequestEntry[] }) {
  return (
    <Table
      caption="Audit requests"
      columns={COLUMNS}
      rows={requests}
      getRowKey={(request) => request.id}
    />
  );
}
