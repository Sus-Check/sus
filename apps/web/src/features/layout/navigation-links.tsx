import Link from 'next/link';
import { MoreMenu } from './more-menu';
import { MAIN_PAGES, type SitePage } from './pages';
import { getTabStyle, TabFace } from './tab';

interface NavigationLinksProps {
  activePage: SitePage;
}

/** The main menu: one tab for each task, with its ink color on top. */
export function NavigationLinks({ activePage }: NavigationLinksProps) {
  return (
    <nav aria-label="Main">
      <ul className="flex gap-1">
        {MAIN_PAGES.map((page) => (
          <li key={page.href}>
            <Link
              href={page.href}
              aria-current={page === activePage ? 'page' : undefined}
              className={getTabStyle(page === activePage)}
            >
              <TabFace color={page.color}>{page.title}</TabFace>
            </Link>
          </li>
        ))}
        <li>
          <MoreMenu activePage={activePage} />
        </li>
      </ul>
    </nav>
  );
}
