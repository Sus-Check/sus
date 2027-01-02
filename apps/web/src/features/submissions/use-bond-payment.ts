'use client';

import type { Address } from '@sus/core';
import { formatTokenAmount } from '@/components/format';
import { PRICES } from '@/data/pricing';
import { sessionStore } from '@/data/session-store';
import type { Submission } from '@/data/submissions';
import { createId } from '@/features/session/create-id';
import { useStartTransaction } from '@/features/transaction/transaction-provider';
import type { SubmissionValues } from './submission-form-values';

/** Opens the bond payment and sends the finding to review. */
export function useBondPayment() {
  const startTransaction = useStartTransaction();

  return function payBond(address: Address, values: SubmissionValues) {
    const id = createId('F');

    startTransaction({
      title: 'Review your bond',
      amount: PRICES.findingBond,
      details: [
        { label: 'Finding', value: values.title },
        { label: 'Bounty if approved', value: formatTokenAmount(PRICES.findingBounty) },
        { label: 'If rejected', value: 'You lose the bond' },
      ],
      confirmLabel: 'Pay bond',
      successMessage: `Your finding is under review as ${id}.`,
      nextStep: { label: 'View status', href: '/activity' },
      onConfirmed: ({ hash, confirmedAt }) => {
        const submission: Submission = {
          ...values,
          id,
          address,
          hash,
          outcome: 'approved',
          bond: PRICES.findingBond,
          bounty: PRICES.findingBounty,
          createdAt: confirmedAt,
        };

        sessionStore.update(({ submissions }) => ({
          submissions: [submission, ...submissions],
        }));
      },
    });
  };
}
