import type { Address, TransactionHash } from '@sus/core';
import { PUBLIC_LEDGER } from '@/mocks/ledger';
import { CONNECTED_ADDRESS } from '@/mocks/wallet';
import { getApiBaseUrl } from './api';
import type { AuditRequest } from './requests';
import type { SubmissionEntry } from './submissions';

export type LedgerType = 'payment' | 'bounty' | 'bond';

export interface LedgerEntry {
  id: string;
  date: string;
  type: LedgerType;
  description: string;
  amount: number;
  wallet: Address;
  hash: TransactionHash;
}

export async function listPublicLedger(): Promise<LedgerEntry[]> {
  const apiUrl = getApiBaseUrl();
  if (!apiUrl) {
    return PUBLIC_LEDGER;
  }

  const response = await fetch(`${apiUrl}/ledger?limit=50`, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`API ledger request failed (${response.status}).`);
  }

  const payload = (await response.json()) as { items: LedgerEntry[] };
  return payload.items;
}

export function createRequestEntry(request: AuditRequest): LedgerEntry {
  const service = request.kind === 'project' ? 'Project audit' : 'Deep audit';

  return {
    id: `payment-${request.id}`,
    date: request.createdAt,
    type: 'payment',
    description: `${service}, ${request.tokenName ?? request.id}`,
    amount: request.amount,
    wallet: CONNECTED_ADDRESS,
    hash: request.hash,
  };
}

function createReviewEntries(submission: SubmissionEntry): LedgerEntry[] {
  const shared = {
    date: submission.reviewedAt,
    wallet: CONNECTED_ADDRESS,
    hash: submission.payoutHash,
  };

  if (submission.status === 'reviewing') {
    return [];
  }

  if (submission.status === 'rejected') {
    const description = `Bond lost, ${submission.id}`;
    return [
      {
        ...shared,
        id: `lost-${submission.id}`,
        type: 'bond',
        description,
        amount: submission.bond,
      },
    ];
  }

  return [
    {
      ...shared,
      id: `bounty-${submission.id}`,
      type: 'bounty',
      description: `Approved finding, ${submission.id}`,
      amount: submission.bounty,
    },
    {
      ...shared,
      id: `returned-${submission.id}`,
      type: 'bond',
      description: `Bond returned, ${submission.id}`,
      amount: submission.bond,
    },
  ];
}

export function createSubmissionEntries(submission: SubmissionEntry): LedgerEntry[] {
  const bondEntry: LedgerEntry = {
    id: `bond-${submission.id}`,
    date: submission.createdAt,
    type: 'bond',
    description: `Bond placed, ${submission.id}`,
    amount: submission.bond,
    wallet: CONNECTED_ADDRESS,
    hash: submission.hash,
  };

  return [...createReviewEntries(submission), bondEntry];
}
