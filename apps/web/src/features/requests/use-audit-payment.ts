'use client';

import { shortenHex, type Address } from '@sus/core';
import { formatTokenAmount } from '@/components/format';
import { getDiscount, type AuditLane } from '@/data/pricing';
import type { AuditRequest } from '@/data/requests';
import { sessionStore } from '@/data/session-store';
import { createId } from '@/features/session/create-id';
import { useSession } from '@/features/session/use-session';
import { useStartTransaction } from '@/features/transaction/transaction-provider';

interface AuditOrder {
  title: string;
  address: Address;
  tokenName?: string;
  kind: AuditRequest['kind'];
  lane: AuditLane;
  price: number;
}

/** Opens the payment dialog and adds the paid audit to the queue. */
export function useAuditPayment() {
  const startTransaction = useStartTransaction();
  const { tier } = useSession();

  return function payForAudit({ title, price, ...order }: AuditOrder) {
    const id = createId('R');
    const discount = getDiscount(price, tier);
    const amount = price - discount;

    startTransaction({
      title,
      amount,
      details: [
        { label: 'Contract', value: order.tokenName ?? shortenHex(order.address) },
        { label: 'Price', value: formatTokenAmount(price) },
        {
          label: `${tier.name} discount, ${tier.discountPercent}%`,
          value: `−${formatTokenAmount(discount)}`,
        },
      ],
      confirmLabel: 'Pay now',
      successMessage: `Your audit is in the queue as ${id}.`,
      nextStep: { label: 'View progress', href: `/queue/${id}` },
      onConfirmed: ({ hash, confirmedAt }) => {
        const request = { ...order, id, amount, hash, createdAt: confirmedAt };
        sessionStore.update(({ requests }) => ({ requests: [request, ...requests] }));
      },
    });
  };
}
