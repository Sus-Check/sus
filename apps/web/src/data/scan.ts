import { CHECKS, type Address } from '@sus/core';
import { TIMING } from '@/mocks/timing';
import { getApiBaseUrl } from './api';
import { getScenario } from './scenario';
import { wait } from './wait';

export type ScanOutcome = 'success' | 'failed' | 'not-a-contract';

export const QUICK_CHECKS = CHECKS.filter((check) => check.depth === 'quick');

interface ScanStatusResponse {
  status: 'queued' | 'running' | 'completed' | 'failed';
  errorMessage?: string;
}

async function runLiveScan(
  apiUrl: string,
  address: Address,
  onProgress: (completed: number) => void,
): Promise<ScanOutcome> {
  const startResponse = await fetch(`${apiUrl}/scans`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ address, depth: 'quick' }),
  });

  if (!startResponse.ok) {
    return 'failed';
  }

  const { scanId } = (await startResponse.json()) as { scanId: string };
  onProgress(1);

  for (let attempt = 0; attempt < 60; attempt += 1) {
    await wait(1500);
    const statusResponse = await fetch(`${apiUrl}/scans/${scanId}`, {
      cache: 'no-store',
    });
    if (!statusResponse.ok) {
      continue;
    }

    const data = (await statusResponse.json()) as ScanStatusResponse;
    if (data.status === 'running') {
      onProgress(Math.min(QUICK_CHECKS.length - 1, Math.max(2, attempt + 2)));
    } else if (data.status === 'completed') {
      onProgress(QUICK_CHECKS.length);
      return 'success';
    } else if (data.status === 'failed') {
      const isNotContract = data.errorMessage
        ?.toLowerCase()
        .includes('no deployed contract bytecode');
      return isNotContract ? 'not-a-contract' : 'failed';
    }
  }

  return 'failed';
}

/** Runs each quick check in order and reports how many have finished. */
export async function runScan(
  onProgress: (completed: number) => void,
  address?: Address,
): Promise<ScanOutcome> {
  const apiUrl = getApiBaseUrl();
  if (apiUrl && address) {
    try {
      return await runLiveScan(apiUrl, address, onProgress);
    } catch {
      return 'failed';
    }
  }

  const outcome = getScenario('scan');
  const failAfter = outcome === 'success' ? QUICK_CHECKS.length : 1;

  for (let completed = 1; completed <= failAfter; completed += 1) {
    await wait(TIMING.scanCheck);
    onProgress(completed);
  }

  return outcome;
}
