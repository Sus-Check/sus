import Link from 'next/link';
import { classNames } from '@/components/class-names';
import { INK_FILLS } from '@/components/tone';
import { SITE_PAGES, type SitePage } from './pages';

interface NavigationLinksProps {
  activePage: SitePage;
}

/** The main menu: one tab for each page, with its ink color on top. */
export function NavigationLinks({ activePage }: NavigationLinksProps) {
  return (
    <nav aria-label="Main">
      <ul className="flex gap-1">
        {SITE_PAGES.map((page) => (
          <li key={page.href}>
            <NavigationTab page={page} isActive={page === activePage} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function NavigationTab({ page, isActive }: { page: SitePage; isActive: boolean }) {
  return (
    <Link
      href={page.href}
      aria-current={isActive ? 'page' : undefined}
      className={classNames(
        'group agate flex min-h-11 flex-col border border-ink font-bold whitespace-nowrap transition-colors active:translate-y-px',
        isActive ? 'bg-ink text-paper' : 'hover:bg-ink hover:text-paper',
      )}
    >
      <span
        aria-hidden
        className={classNames(
          'h-2 transition-[height] group-hover:h-3',
          INK_FILLS[page.color],
        )}
      />
      <span className="flex grow items-center px-2.5 xl:px-3.5">{page.title}</span>
    </Link>
  );
}
