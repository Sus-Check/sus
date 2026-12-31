import type { TransactionHash } from '@sus/core';
import { sampleHash } from '@/mocks/sample-hash';
import { TIMING } from '@/mocks/timing';
import { getScenario } from './scenario';
import { wait } from './wait';

let submittedCount = 0;

/** Returns false when the user rejects the request in the wallet. */
export async function requestSignature(): Promise<boolean> {
  await wait(TIMING.walletSignature);
  return getScenario('transaction') !== 'rejected';
}

export function submitTransaction(): TransactionHash {
  submittedCount += 1;
  return sampleHash(submittedCount);
}

/** Returns false when the network rejects the transaction. */
export async function waitForConfirmation(): Promise<boolean> {
  await wait(TIMING.transactionConfirmation);
  return getScenario('transaction') !== 'failed';
}
