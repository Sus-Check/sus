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
    title: 'Deep audit',
    description: 'Have every line of a contract read',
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
  href: string;
  summary: string;
  color: InkColor;
  /** Keeps the page under "More" in the menu. */
  isRecord?: boolean;
  /** Other paths that belong to this page. */
  childPaths?: string[];
}

/** The pages of the paper, in reading order. */
export const SITE_PAGES: readonly SitePage[] = [
  {
    tag: 'Page 1',
    title: 'Check token',
    href: '/',
    summary: 'Check a contract before you buy',
    color: 'ink',
    childPaths: ['/scan', '/activity'],
  },
  {
    tag: 'Page 2',
    title: PAGE_OPENERS.leaderboard.title,
    href: '/leaderboard',
    summary: 'Every audited token by SUS Score',
    color: 'cyan',
    childPaths: ['/token'],
  },
  {
    tag: 'Page 3',
    title: PAGE_OPENERS.queue.title,
    href: '/queue',
    summary: 'Request one, or follow the queue',
    color: 'magenta',
    childPaths: ['/request'],
  },
  {
    tag: 'Page 4',
    title: PAGE_OPENERS.ledger.title,
    href: '/ledger',
    summary: 'Every payment, bounty, and bond',
    color: 'yellow',
    isRecord: true,
  },
  {
    tag: 'Page 5',
    title: 'Report a finding',
    href: '/submit',
    summary: 'Earn a bounty for what the scan missed',
    color: 'navy',
  },
  {
    tag: 'Page 6',
    title: 'Audit my project',
    href: '/project-audit',
    summary: 'Get a public report and a badge',
    color: 'green',
  },
  {
    tag: 'Last page',
    title: PAGE_OPENERS.methodology.title,
    href: '/methodology',
    summary: 'How a contract gets its score',
    color: 'rust',
    isRecord: true,
  },
];

/** What readers come to do. The other pages keep the records. */
export const MAIN_PAGES = SITE_PAGES.filter((page) => !page.isRecord);
export const RECORD_PAGES = SITE_PAGES.filter((page) => page.isRecord);

const FRONT_PAGE = SITE_PAGES[0] as SitePage;

function ownsPath(page: SitePage, pathname: string): boolean {
  const paths = [page.href, ...(page.childPaths ?? [])].filter((path) => path !== '/');
  return paths.some((path) => pathname.startsWith(path));
}

export function getPageForPath(pathname: string): SitePage {
  return SITE_PAGES.find((page) => ownsPath(page, pathname)) ?? FRONT_PAGE;
}

/** Title of the browser tab, without the site name. The front page has only that name. */
export function getTabTitle(page: SitePage): string | undefined {
  return page === FRONT_PAGE ? undefined : page.title;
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
