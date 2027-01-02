import type { TransactionHash } from '@sus/core';

/** Returns false until the live $SUS payment contract is configured. */
export async function requestSignature(): Promise<boolean> {
  return false;
}

export function submitTransaction(): TransactionHash {
  throw new Error('On-chain $SUS payment contract is not configured yet.');
}

/** Returns false until the live $SUS payment contract is configured. */
export async function waitForConfirmation(): Promise<boolean> {
  return false;
}
