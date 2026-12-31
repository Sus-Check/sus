'use client';

import { ButtonLink } from '@/components/button';
import { DetailList } from '@/components/detail-list';
import { AddressLink, TransactionLink } from '@/components/explorer-link';
import { formatDate, formatTokenAmount } from '@/components/format';
import { Desk } from '@/components/desk';
import { Page } from '@/components/page';
import { getStepState, StepList } from '@/components/step-list';
import type { AuditRequestEntry, RequestStatus } from '@/data/requests';
import { useSession } from '@/features/session/use-session';
import { ProjectBadge } from './project-badge';
import { REQUEST_KIND_NAMES } from './request-status';

const STEPS = [
  { title: 'Payment', description: 'The network confirmed the payment.' },
  { title: 'Queue', description: 'The audit waits for its turn.' },
  { title: 'Audit', description: 'Code analysis and larp check are running.' },
  { title: 'Report', description: 'The updated report is public.' },
];

const ACTIVE_STEPS: Record<RequestStatus, number> = {
  queued: 1,
  running: 2,
  completed: STEPS.length,
};

interface RequestProgressProps {
  id: string;
  publicRequests: AuditRequestEntry[];
}

export function RequestProgress({ id, publicRequests }: RequestProgressProps) {
  const { requests } = useSession();
  const request = [...requests, ...publicRequests].find((item) => item.id === id);

  if (!request) {
    return (
      <Page
        title="Request not found"
        description="Check the request number, or find the request in the queue."
      >
        <ButtonLink href="/queue">Open the queue</ButtonLink>
      </Page>
    );
  }

  const isCompleted = request.status === 'completed';
  const activeStep = ACTIVE_STEPS[request.status];

  const details = [
    { label: 'Contract', value: <AddressLink address={request.address} /> },
    { label: 'Paid', value: formatTokenAmount(request.amount) },
    { label: 'Transaction', value: <TransactionLink hash={request.hash} /> },
    { label: 'Requested', value: formatDate(request.createdAt) },
  ];

  return (
    <Desk
      label={`${REQUEST_KIND_NAMES[request.kind]} · ${request.id}`}
      title={isCompleted ? 'Audit complete' : 'Audit in progress'}
      description={
        isCompleted
          ? 'The updated report is public.'
          : 'You can leave this page. The audit keeps running.'
      }
      picture={{ scene: 'audit', color: 'yellow' }}
    >
      <div className="space-y-8">
        <StepList
          steps={STEPS.map((step, index) => ({
            ...step,
            state: getStepState(index, activeStep),
          }))}
        />
        <DetailList details={details} />
        {isCompleted && (
          <ButtonLink href={`/token/${request.address}`}>View report</ButtonLink>
        )}
        {isCompleted && request.kind === 'project' && (
          <ProjectBadge address={request.address} />
        )}
      </div>
    </Desk>
  );
}
