'use client';

import type { Address } from '@sus/core';
import { useEffect, useState } from 'react';
import { runScan, type ScanOutcome } from '@/data/scan';
import { sessionStore } from '@/data/session-store';

function saveScannedAddress(address: Address) {
  sessionStore.update(({ scannedAddresses }) => ({
    scannedAddresses: [...new Set([...scannedAddresses, address])],
  }));
}

export function useScan(address: Address) {
  const [attempt, setAttempt] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [outcome, setOutcome] = useState<ScanOutcome | null>(null);

  useEffect(() => {
    let isActive = true;

    async function scan() {
      const result = await runScan((count) => {
        if (isActive) {
          setCompleted(count);
        }
      }, address);

      if (!isActive) {
        return;
      }

      if (result === 'success') {
        saveScannedAddress(address);
      }

      setOutcome(result);
    }

    void scan();

    return () => {
      isActive = false;
    };
  }, [address, attempt]);

  function retry() {
    setCompleted(0);
    setOutcome(null);
    setAttempt((current) => current + 1);
  }

  return { completed, outcome, retry };
}
