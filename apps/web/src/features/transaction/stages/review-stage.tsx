'use client';

import { Button } from '@/components/button';
import { DetailList } from '@/components/detail-list';
import { formatTokenAmount } from '@/components/format';
import { NETWORK_FEE } from '@/data/pricing';
import { useSession } from '@/features/session/use-session';
import type { TransactionIntent } from '../transaction-types';

interface ReviewStageProps {
  intent: TransactionIntent;
  onConfirm: () => void;
  onClose: () => void;
}

export function ReviewStage({ intent, onConfirm, onClose }: ReviewStageProps) {
  const { balance } = useSession();
  const missingAmount = intent.amount - balance;
  const hasEnough = missingAmount <= 0;

  const details = [
    ...intent.details,
    { label: 'Network fee', value: NETWORK_FEE },
    { label: 'Your balance', value: formatTokenAmount(balance) },
  ];

  return (
    <>
      <DetailList details={details} />
      <p className="my-5 flex items-baseline justify-between">
        <span className="label">Total</span>
        <span className="headline text-4xl">{formatTokenAmount(intent.amount)}</span>
      </p>
      {!hasEnough && (
        <p role="alert" className="agate mb-5 font-bold text-rust">
          Your balance is too low. Add {formatTokenAmount(missingAmount)} to continue.
        </p>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button disabled={!hasEnough} onClick={onConfirm}>
          {intent.confirmLabel}
        </Button>
      </div>
    </>
  );
}
