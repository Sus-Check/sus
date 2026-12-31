'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { calculateBalance } from '@/data/balance';
import { clock } from '@/data/clock';
import { getHolderTier } from '@/data/pricing';
import { withRequestStatus } from '@/data/requests';
import { EMPTY_SESSION, sessionStore } from '@/data/session-store';
import { withSubmissionStatus } from '@/data/submissions';

function useNow(): number {
  return useSyncExternalStore(clock.subscribe, clock.getTime, () => 0);
}

/** Everything the current visitor has done, with live statuses and balance. */
export function useSession() {
  const now = useNow();
  const state = useSyncExternalStore(
    sessionStore.subscribe,
    sessionStore.getState,
    () => EMPTY_SESSION,
  );

  return useMemo(() => {
    const requests = state.requests.map((request) => withRequestStatus(request, now));
    const submissions = state.submissions.map((item) => withSubmissionStatus(item, now));
    const balance = calculateBalance(requests, submissions);

    return { ...state, requests, submissions, balance, tier: getHolderTier(balance) };
  }, [state, now]);
}
