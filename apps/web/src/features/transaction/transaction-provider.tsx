'use client';

import { createContext, use, useCallback, useState, type ReactNode } from 'react';
import { TransactionDialog } from './transaction-dialog';
import { TransactionNotification } from './transaction-notification';
import type { TransactionIntent } from './transaction-types';
import { useTransactionFlow } from './use-transaction-flow';

type StartTransaction = (intent: TransactionIntent) => void;

const TransactionContext = createContext<StartTransaction | null>(null);

export function TransactionProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const { transaction, review, cancel, confirm, clear } = useTransactionFlow();
  const isPending = transaction?.stage === 'pending';

  const start = useCallback<StartTransaction>(
    (intent) => {
      if (!isPending) {
        review(intent);
      }

      setIsOpen(true);
    },
    [isPending, review],
  );

  function close() {
    setIsOpen(false);

    if (transaction?.stage === 'approving' || transaction?.stage === 'confirming') {
      cancel();
    }

    if (!isPending) {
      clear();
    }
  }

  return (
    <TransactionContext value={start}>
      {children}
      {transaction && isOpen && (
        <TransactionDialog
          transaction={transaction}
          onConfirm={() => confirm(transaction.intent)}
          onCancel={cancel}
          onClose={close}
        />
      )}
      {transaction && !isOpen && (
        <TransactionNotification
          transaction={transaction}
          onOpen={() => setIsOpen(true)}
          onDismiss={clear}
        />
      )}
    </TransactionContext>
  );
}

export function useStartTransaction(): StartTransaction {
  const start = use(TransactionContext);

  if (!start) {
    throw new Error('useStartTransaction must be used inside TransactionProvider.');
  }

  return start;
}
