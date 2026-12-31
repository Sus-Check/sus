'use client';

import { usePathname } from 'next/navigation';
import { RegistrationMark } from '@/components/marks';
import { TextArrow } from '@/components/text-arrow';
import { TextLink } from '@/components/text-link';
import { NextPage } from './next-page';
import { getPageForPath, SITE_PAGES } from './pages';

/** Closes a page with links to the ones before and after it. */
export function SiteFooter() {
  const pathname = usePathname();
  const page = getPageForPath(pathname);
  const index = SITE_PAGES.indexOf(page);
  const previousPage = SITE_PAGES.at(index - 1);
  const nextPage = SITE_PAGES[(index + 1) % SITE_PAGES.length];
  const isLastPage = index === SITE_PAGES.length - 1;
  const runsOn = !isLastPage && pathname === page.href;

  return (
    <>
      <footer className="px-4 pt-6 pb-10 md:px-8 lg:px-12">
        <nav
          aria-label="Other pages"
          className="agate flex justify-between gap-6 border-t border-ink pt-5"
        >
          {previousPage && (
            <TextLink href={previousPage.href}>
              <TextArrow direction="back" />
              {previousPage.tag}: {previousPage.title}
            </TextLink>
          )}
          {nextPage && (
            <TextLink href={nextPage.href}>
              {nextPage.tag}: {nextPage.title} <TextArrow direction="forward" />
            </TextLink>
          )}
        </nav>
        <p className="agate mt-5 max-w-prose text-soft">
          Reports are automated. They are not a safety guarantee or financial advice. SUS
          Check is independent and not affiliated with any audited project.
        </p>
        <div aria-hidden className="mt-10 flex items-center gap-3">
          <span className="label">Cut</span>
          <span className="grow border-t border-dashed border-ink" />
          <RegistrationMark />
          <span className="grow border-t border-dashed border-ink" />
          {runsOn && (
            <span className="label">
              {nextPage?.tag} {nextPage?.title}
            </span>
          )}
        </div>
      </footer>
      {nextPage && runsOn && <NextPage key={nextPage.href} page={nextPage} />}
    </>
  );
}
