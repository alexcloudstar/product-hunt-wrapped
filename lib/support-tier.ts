const SUPPORT_TIERS = [
  { above: 1000, label: 'Legendary Hunter' },
  { above: 500, label: 'Elite Supporter' },
  { above: 100, label: 'Active Citizen' },
];
const BASE_TIER_LABEL = 'Growing Peer';

export const getSupportTierLabel = (count: number): string =>
  SUPPORT_TIERS.find(tier => count > tier.above)?.label ?? BASE_TIER_LABEL;
