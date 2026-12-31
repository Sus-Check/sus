/**
 * The first option of each scenario is the default.
 * Add an option to the page URL to see another outcome, such as `?transaction=failed`.
 */
export const SCENARIOS = {
  scan: ['success', 'failed', 'not-a-contract'],
  wallet: ['connected', 'rejected', 'wrong-network'],
  transaction: ['success', 'rejected', 'failed'],
  review: ['approved', 'rejected'],
} as const;
