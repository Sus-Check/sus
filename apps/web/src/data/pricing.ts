import { HOLDER_TIERS, PRICES } from '@/mocks/pricing';

export { HOLDER_TIERS, NETWORK_FEE, PRICES } from '@/mocks/pricing';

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
