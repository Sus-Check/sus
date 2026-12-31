import { SeverityBadge } from '@/components/badge';
import { TransactionLink } from '@/components/explorer-link';
import { formatTokenAmount } from '@/components/format';
import { Table, type Column } from '@/components/table';
import type { SubmissionEntry } from '@/data/submissions';

function describeResult(submission: SubmissionEntry): string {
  const results = {
    reviewing: 'Under review',
    approved: `Approved, ${formatTokenAmount(submission.bounty)} paid and bond returned`,
    rejected: 'Rejected, the evidence did not support the finding. Bond lost',
  };

  return results[submission.status];
}

const COLUMNS: Column<SubmissionEntry>[] = [
  {
    header: 'Finding',
    render: (submission) => (
      <>
        <span className="headline block text-2xl">{submission.title}</span>
        <span className="font-mono text-soft">{submission.id}</span>
      </>
    ),
  },
  { header: 'Status', render: describeResult },
  {
    header: 'Severity',
    isSecondary: true,
    render: (submission) => <SeverityBadge severity={submission.severity} />,
  },
  {
    header: 'Bond',
    isSecondary: true,
    render: (submission) => <TransactionLink hash={submission.hash} />,
  },
];

export function SubmissionTable({ submissions }: { submissions: SubmissionEntry[] }) {
  return (
    <Table
      caption="Your submitted findings"
      columns={COLUMNS}
      rows={submissions}
      getRowKey={(submission) => submission.id}
    />
  );
}
