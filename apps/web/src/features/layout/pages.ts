import type { HeadingStyle } from '@/components/section-heading';
import type { InkColor } from '@/components/tone';

export interface PageOpenerContent {
  title: string;
  description: string;
  style: HeadingStyle;
}

/** The name of each page, as it is printed at the top. */
export const PAGE_OPENERS = {
  leaderboard: {
    title: 'Leaderboard',
    description: 'Every audited token on Robinhood Chain, by SUS Score',
    style: 'slab',
  },
  queue: {
    title: 'Queue',
    description: 'Paid audits, in the order they run',
    style: 'outline',
  },
  ledger: {
    title: 'Ledger',
    description: 'Every payment, bounty, and bond, with its transaction',
    style: 'leaded',
  },
  methodology: {
    title: 'Methodology',
    description: 'How a contract gets its score, and what each label means',
    style: 'slab',
  },
} as const satisfies Record<string, PageOpenerContent>;

export interface SitePage {
  tag: string;
  title: string;
  /** Title of the browser tab. The front page uses the site name. */
  documentTitle?: string;
  href: string;
  summary: string;
  color: InkColor;
  /** Other paths that belong to this page. */
  childPaths?: string[];
}

/** The pages of the paper, in reading order. */
export const SITE_PAGES: readonly SitePage[] = [
  {
    tag: 'Page 1',
    title: 'Front page',
    href: '/',
    summary: 'Check a contract before you buy',
    color: 'ink',
    childPaths: ['/scan', '/activity'],
  },
  {
    tag: 'Page 2',
    title: 'Leaderboard',
    documentTitle: 'Leaderboard',
    href: '/leaderboard',
    summary: 'Every audited token by SUS Score',
    color: 'cyan',
    childPaths: ['/token'],
  },
  {
    tag: 'Page 3',
    title: 'Queue',
    documentTitle: 'Audit queue',
    href: '/queue',
    summary: 'Paid audits, in the order they run',
    color: 'magenta',
    childPaths: ['/request'],
  },
  {
    tag: 'Page 4',
    title: 'Ledger',
    documentTitle: 'Ledger',
    href: '/ledger',
    summary: 'Every payment, bounty, and bond',
    color: 'yellow',
  },
  {
    tag: 'Page 5',
    title: 'Bounties',
    documentTitle: 'Submit a finding',
    href: '/submit',
    summary: 'Find what the scan missed',
    color: 'navy',
  },
  {
    tag: 'Page 6',
    title: 'Projects',
    documentTitle: 'Audit your project',
    href: '/project-audit',
    summary: 'Audit your own contract',
    color: 'green',
  },
  {
    tag: 'Last page',
    title: 'Methodology',
    documentTitle: 'Methodology',
    href: '/methodology',
    summary: 'How a contract gets its score',
    color: 'rust',
  },
];

const FRONT_PAGE = SITE_PAGES[0] as SitePage;

function ownsPath(page: SitePage, pathname: string): boolean {
  const paths = [page.href, ...(page.childPaths ?? [])].filter((path) => path !== '/');
  return paths.some((path) => pathname.startsWith(path));
}

export function getPageForPath(pathname: string): SitePage {
  return SITE_PAGES.find((page) => ownsPath(page, pathname)) ?? FRONT_PAGE;
}

/** True for the pages that share one long strip of paper. */
export function isPaperPath(pathname: string): boolean {
  return SITE_PAGES.some((page) => page.href === pathname);
}

/** Changes only when another document opens, not when the reader scrolls on. */
export function getDocumentKey(pathname: string): string {
  return isPaperPath(pathname) ? '/' : pathname;
}

interface Neighbors {
  previousPage?: SitePage;
  nextPage?: SitePage;
}

export function getNeighbors(page: SitePage): Neighbors {
  const index = SITE_PAGES.indexOf(page);

  return {
    previousPage: SITE_PAGES.at(index - 1),
    nextPage: SITE_PAGES[(index + 1) % SITE_PAGES.length],
  };
}
