import type { Claim } from '@sus/core';

/** Project claims that reports in `reports.ts` refer to by key. */
export const CLAIMS = {
  liveProven: {
    id: 'live-proven',
    statement: 'Live on mainnet',
    status: 'proven',
    explanation: 'The contract is deployed and has regular transactions.',
  },
  liveContradicted: {
    id: 'live-contradicted',
    statement: 'Live on mainnet since October',
    status: 'contradicted',
    explanation: 'The contract was deployed in December and has 4 transactions.',
  },
  openSourceProven: {
    id: 'open-source-proven',
    statement: 'Fully open source',
    status: 'proven',
    explanation: 'The public repository compiles to the deployed bytecode.',
  },
  openSourceUnproven: {
    id: 'open-source-unproven',
    statement: 'Fully open source',
    status: 'unproven',
    explanation: 'The repository exists, but the main contract is not in it.',
  },
  openSourceContradicted: {
    id: 'open-source-contradicted',
    statement: 'Fully open source',
    status: 'contradicted',
    explanation: 'The repository has one commit, and its code differs from the contract.',
  },
  burnProven: {
    id: 'burn-proven',
    statement: 'Developer tokens are burned',
    status: 'proven',
    explanation: 'The full developer balance was sent to the burn address.',
  },
  burnContradicted: {
    id: 'burn-contradicted',
    statement: 'Developer tokens are 100% burned',
    status: 'contradicted',
    explanation: 'The burn covered 40%. A linked wallet still holds the rest.',
  },
} as const satisfies Record<string, Claim>;
