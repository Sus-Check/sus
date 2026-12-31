import type { DeskContent } from '@/components/desk';
import { formatTokenAmount } from '@/components/format';
import { PRICES } from '@/data/pricing';

const BOUNTY = formatTokenAmount(PRICES.findingBounty);
const BOND = formatTokenAmount(PRICES.findingBond);

/** Desks that also show at the foot of the page before, where the paper runs on. */
export const PAGE_DESKS = {
  bounties: {
    label: 'The desk · Bounties',
    title: 'Submit a finding',
    picture: { scene: 'finding', color: 'cyan' },
    description: `An approved finding earns ${BOUNTY}. You place a ${BOND} bond, and lose it if the finding is false.`,
  },
  projects: {
    label: 'The desk · Projects',
    title: 'Audit your project',
    picture: { scene: 'stamp', color: 'green' },
    description: 'Get a public report and a SUS Checked badge for your website.',
  },
} as const satisfies Record<string, DeskContent>;
