import type { DeskContent } from '@/components/desk';
import { formatTokenAmount } from '@/components/format';
import { PRICES } from '@/data/pricing';
import { getPageForPath } from './pages';

const BOUNTY = formatTokenAmount(PRICES.findingBounty);
const BOND = formatTokenAmount(PRICES.findingBond);

/** The working area of each page that has a form. */
export const PAGE_DESKS = {
  finding: {
    label: 'The desk · Findings',
    title: getPageForPath('/submit').title,
    picture: { scene: 'finding', color: 'cyan' },
    description: `An approved finding earns ${BOUNTY}. You place a ${BOND} bond, and lose it if the finding is false.`,
  },
  project: {
    label: 'The desk · Projects',
    title: getPageForPath('/project-audit').title,
    picture: { scene: 'stamp', color: 'green' },
    description: 'Get a public report and a SUS Checked badge for your website.',
  },
} as const satisfies Record<string, DeskContent>;
