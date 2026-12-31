/** All amounts are in $SUS. */
export const PRICES = {
  standardAudit: 500,
  priorityAudit: 1_250,
  projectAudit: 4_000,
  findingBond: 250,
  findingBounty: 1_500,
};

export const HOLDER_TIERS = [
  { name: 'Reader', minimumBalance: 0, discountPercent: 0 },
  { name: 'Analyst', minimumBalance: 5_000, discountPercent: 10 },
  { name: 'Inspector', minimumBalance: 25_000, discountPercent: 25 },
] as const;

export const NETWORK_FEE = '0.00012 ETH';
