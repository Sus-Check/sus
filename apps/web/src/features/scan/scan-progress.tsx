'use client';

import type { Address } from '@sus/core';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button, ButtonLink } from '@/components/button';
import { Notice } from '@/components/notice';
import { getStepState, StepList, type Step } from '@/components/step-list';
import { QUICK_CHECKS } from '@/data/scan';
import { useScan } from './use-scan';

export function ScanProgress({ address }: { address: Address }) {
  const router = useRouter();
  const { completed, outcome, retry } = useScan(address);
  const isFailed = outcome === 'failed';

  useEffect(() => {
    if (outcome === 'success') {
      router.replace(`/token/${address}`);
    }
  }, [address, outcome, router]);

  if (outcome === 'not-a-contract') {
    return (
      <Notice
        title="This address is not a contract"
        action={<ButtonLink href="/">Check another address</ButtonLink>}
      >
        It belongs to a regular wallet. Copy the token contract address and try again.
      </Notice>
    );
  }

  const steps = QUICK_CHECKS.map((check, index): Step => {
    const state = getStepState(index, completed);

    return {
      title: check.name,
      description: check.description,
      state: isFailed && state === 'active' ? 'failed' : state,
    };
  });

  return (
    <div className="space-y-6">
      {isFailed && (
        <Notice
          title="The scan stopped"
          action={<Button onClick={retry}>Scan again</Button>}
        >
          The network did not respond. No report was published.
        </Notice>
      )}
      <StepList steps={steps} />
    </div>
  );
}
