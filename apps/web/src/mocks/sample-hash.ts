import type { TransactionHash } from '@sus/core';
import { network } from '@/data/network';
import { TRANSACTION_HASHES } from './transaction-hashes';

/** Picks a sample transaction. Any whole number works because the list repeats. */
export function sampleHash(index: number): TransactionHash {
  const hashes = TRANSACTION_HASHES[network.id];
  const hash = hashes[index % hashes.length];

  if (!hash) {
    throw new Error(`Add sample transactions for ${network.id}.`);
  }

  return hash;
}
