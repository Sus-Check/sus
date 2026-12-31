'use client';

import { useCallback, useRef, useState } from 'react';
import { sessionStore } from '@/data/session-store';
import {
  requestSignature,
  submitTransaction,
  waitForConfirmation,
} from '@/data/transactions';
import type { ActiveTransaction, TransactionIntent } from './transaction-types';

async function approveSpending(): Promise<boolean> {
  const isApproved = await requestSignature();

  if (isApproved) {
    sessionStore.update(() => ({ hasSpendingApproval: true }));
  }

  return isApproved;
}

/** Moves one transaction from review to its final result. */
export function useTransactionFlow() {
  const [transaction, setTransaction] = useState<ActiveTransaction | null>(null);
  const attemptRef = useRef(0);

  const review = useCallback((intent: TransactionIntent) => {
    attemptRef.current += 1;
    setTransaction({ intent, stage: 'review' });
  }, []);

  /** Ignores any wallet response that arrives after the user cancels. */
  function cancel() {
    attemptRef.current += 1;
    setTransaction((current) => current && { ...current, stage: 'rejected' });
  }

  async function confirm(intent: TransactionIntent) {
    attemptRef.current += 1;
    const attempt = attemptRef.current;
    const isCurrent = () => attempt === attemptRef.current;

    const moveTo = (change: Omit<ActiveTransaction, 'intent'>) => {
      if (isCurrent()) {
        setTransaction({ intent, ...change });
      }
    };

    if (!sessionStore.getState().hasSpendingApproval) {
      moveTo({ stage: 'approving' });
      const isApproved = await approveSpending();

      if (!isApproved) {
        moveTo({ stage: 'rejected' });
        return;
      }
    }

    moveTo({ stage: 'confirming' });
    const isSigned = await requestSignature();

    if (!isSigned || !isCurrent()) {
      moveTo({ stage: 'rejected' });
      return;
    }

    const hash = submitTransaction();
    moveTo({ stage: 'pending', hash });
    const isConfirmed = await waitForConfirmation();

    if (!isConfirmed) {
      moveTo({ stage: 'failed', hash });
      return;
    }

    const confirmedAt = new Date().toISOString();
    intent.onConfirmed({ hash, confirmedAt });
    moveTo({ stage: 'success', hash, confirmedAt });
  }

  return { transaction, review, cancel, confirm, clear: () => setTransaction(null) };
}
