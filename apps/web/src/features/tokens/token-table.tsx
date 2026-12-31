import { formatCount, formatDate } from '@/components/format';
import { VerdictBadge } from '@/components/badge';
import { ScoreValue } from '@/components/score';
import { Table, type Column } from '@/components/table';
import type { TokenSummary } from '@/data/reports';
import { TokenLink } from './token-link';

const COLUMNS: Column<TokenSummary>[] = [
  {
    header: 'Token',
    render: (token) => <TokenLink address={token.address} name={token.name} />,
  },
  { header: 'SUS Score', render: (token) => <ScoreValue score={token.score} /> },
  {
    header: 'Larp check',
    render: (token) => <VerdictBadge verdict={token.verdict} />,
  },
  {
    header: 'Findings',
    isSecondary: true,
    render: (token) => formatCount(token.findingCount, 'finding'),
  },
  {
    header: 'Scanned',
    isSecondary: true,
    render: (token) => (
      <time dateTime={token.scannedAt} className="whitespace-nowrap">
        {formatDate(token.scannedAt)}
      </time>
    ),
  },
];

interface TokenTableProps {
  caption: string;
  tokens: TokenSummary[];
}

export function TokenTable({ caption, tokens }: TokenTableProps) {
  return (
    <Table
      caption={caption}
      columns={COLUMNS}
      rows={tokens}
      getRowKey={(token) => token.address}
    />
  );
}
