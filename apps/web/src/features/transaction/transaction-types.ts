import type { TransactionHash } from '@sus/core';
import type { Detail } from '@/components/detail-list';

export type TransactionStage =
  'review' | 'approving' | 'confirming' | 'pending' | 'success' | 'rejected' | 'failed';

export interface TransactionReceipt {
  hash: TransactionHash;
  confirmedAt: string;
}

/** Describes one payment. The transaction dialog handles the rest. */
export interface TransactionIntent {
  title: string;
  details: Detail[];
  amount: number;
  confirmLabel: string;
  successMessage: string;
  nextStep: { label: string; href: string };
  onConfirmed: (receipt: TransactionReceipt) => void;
}

export interface ActiveTransaction {
  intent: TransactionIntent;
  stage: TransactionStage;
  hash?: TransactionHash;
  confirmedAt?: string;
}
