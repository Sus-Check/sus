import { CHECKS } from '@sus/core';
import { TIMING } from '@/mocks/timing';
import { getScenario } from './scenario';
import { wait } from './wait';

export type ScanOutcome = 'success' | 'failed' | 'not-a-contract';

export const QUICK_CHECKS = CHECKS.filter((check) => check.depth === 'quick');

/** Runs each quick check in order and reports how many have finished. */
export async function runScan(
  onProgress: (completed: number) => void,
): Promise<ScanOutcome> {
  const outcome = getScenario('scan');
  const failAfter = outcome === 'success' ? QUICK_CHECKS.length : 1;

  for (let completed = 1; completed <= failAfter; completed += 1) {
    await wait(TIMING.scanCheck);
    onProgress(completed);
  }

  return outcome;
}
