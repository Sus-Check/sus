/** All amounts are in $SUS. */
export const PRICES = {
  standardAudit: 500,
  priorityAudit: 1_250,
  projectAudit: 4_000,
  findingBond: 250,
  findingBounty: 1_500,
} as const;

export const HOLDER_TIERS = [
  { name: 'Reader', minimumBalance: 0, discountPercent: 0 },
  { name: 'Analyst', minimumBalance: 5_000, discountPercent: 10 },
  { name: 'Inspector', minimumBalance: 25_000, discountPercent: 25 },
] as const;

export const NETWORK_FEE = '0.00012 ETH';

export type HolderTier = (typeof HOLDER_TIERS)[number];
export type AuditLane = 'standard' | 'priority';

const LANE_PRICES: Record<AuditLane, number> = {
  standard: PRICES.standardAudit,
  priority: PRICES.priorityAudit,
};

export function getLanePrice(lane: AuditLane): number {
  return LANE_PRICES[lane];
}

export function getHolderTier(balance: number): HolderTier {
  const tier = HOLDER_TIERS.findLast((item) => balance >= item.minimumBalance);
  return tier ?? HOLDER_TIERS[0];
}

export function getDiscount(price: number, tier: HolderTier): number {
  return Math.round((price * tier.discountPercent) / 100);
}
