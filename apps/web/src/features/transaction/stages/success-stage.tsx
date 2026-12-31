import { shortenHex } from '@sus/core';
import { CircleCheck } from 'lucide-react';
import { ButtonLink } from '@/components/button';
import { CopyButton } from '@/components/copy-button';
import { DetailList } from '@/components/detail-list';
import { formatDate, formatTokenAmount } from '@/components/format';
import type { ActiveTransaction } from '../transaction-types';
import { ExplorerButton } from './explorer-button';

interface SuccessStageProps {
  transaction: ActiveTransaction;
  onClose: () => void;
}

export function SuccessStage({ transaction, onClose }: SuccessStageProps) {
  const { intent, hash, confirmedAt } = transaction;

  if (!hash || !confirmedAt) {
    return null;
  }

  const details = [
    { label: 'Amount', value: formatTokenAmount(intent.amount) },
    {
      label: 'Transaction',
      value: <span className="font-mono">{shortenHex(hash)}</span>,
    },
    { label: 'Confirmed', value: formatDate(confirmedAt) },
  ];

  return (
    <>
      <p className="mb-5 flex gap-3">
        <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-green" />
        {intent.successMessage}
      </p>
      <DetailList details={details} />
      <div className="mt-3 mb-6">
        <CopyButton value={hash} label="Copy transaction hash" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ExplorerButton hash={hash} />
        <ButtonLink href={intent.nextStep.href} onClick={onClose}>
          {intent.nextStep.label}
        </ButtonLink>
      </div>
    </>
  );
}
