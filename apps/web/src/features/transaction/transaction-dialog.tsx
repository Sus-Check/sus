'use client';

import type { ReactNode } from 'react';
import { Dialog } from '@/components/dialog';
import { FailedStage } from './stages/failed-stage';
import { PendingStage } from './stages/pending-stage';
import { ReviewStage } from './stages/review-stage';
import { SuccessStage } from './stages/success-stage';
import { WalletStage } from './stages/wallet-stage';
import type { ActiveTransaction, TransactionStage } from './transaction-types';

interface TransactionDialogProps {
  transaction: ActiveTransaction;
  onConfirm: () => void;
  onCancel: () => void;
  onClose: () => void;
}

export function TransactionDialog({
  transaction,
  onConfirm,
  onCancel,
  onClose,
}: TransactionDialogProps) {
  const { intent, stage } = transaction;

  const titles: Record<TransactionStage, string> = {
    review: intent.title,
    approving: 'Approve $SUS spending',
    confirming: 'Confirm in your wallet',
    pending: 'Payment sent',
    success: 'Payment confirmed',
    rejected: 'Payment cancelled',
    failed: 'Payment failed',
  };

  const failure = <FailedStage transaction={transaction} onRetry={onConfirm} />;

  const content: Record<TransactionStage, ReactNode> = {
    review: <ReviewStage intent={intent} onConfirm={onConfirm} onClose={onClose} />,
    approving: (
      <WalletStage onCancel={onCancel}>
        Allow SUS Check to use $SUS from your wallet. You approve this once.
      </WalletStage>
    ),
    confirming: (
      <WalletStage onCancel={onCancel}>
        Check the amount in your wallet, then confirm the payment.
      </WalletStage>
    ),
    pending: <PendingStage transaction={transaction} onClose={onClose} />,
    success: <SuccessStage transaction={transaction} onClose={onClose} />,
    rejected: failure,
    failed: failure,
  };

  return (
    <Dialog label="Payment" title={titles[stage]} onClose={onClose}>
      <div aria-live="polite">{content[stage]}</div>
    </Dialog>
  );
}
