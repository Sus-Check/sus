'use client';

import { usePathname } from 'next/navigation';
import { createContext, useContext, type ReactNode } from 'react';
import { PageFoot } from '@/features/layout/page-foot';
import { PageHead } from '@/features/layout/page-head';
import { getPageForPath, SITE_PAGES } from '@/features/layout/pages';

const SectionContext = createContext<string | null>(null);

interface PaperSectionProps {
  href: string;
  children: ReactNode;
}

/** One page on the strip, from its header to the cut line. */
export function PaperSection({ href, children }: PaperSectionProps) {
  const page = getPageForPath(href);
  const isCurrent = usePathname() === href;
  const isLast = page === SITE_PAGES.at(-1);

  return (
    <SectionContext value={href}>
      <section
        data-page={href}
        tabIndex={-1}
        aria-label={page.title}
        className="bg-paper outline-none"
      >
        <div className="mx-auto flex min-h-lvh max-w-[96rem] flex-col">
          <PageHead page={page} hasFolio={href !== '/'} />
          <div
            id={isCurrent ? 'content' : undefined}
            className="grow px-4 md:px-8 lg:px-12"
          >
            {children}
          </div>
          <PageFoot page={page} runsOn={!isLast} />
        </div>
      </section>
      {!isLast && <div aria-hidden className="press-gap" />}
    </SectionContext>
  );
}

/** The address of the page on the strip that holds this component. */
export function useSectionHref(): string | null {
  return useContext(SectionContext);
}

/** True on the page that the reader is on. A page on its own sheet always is. */
export function useIsCurrentPage(): boolean {
  const href = useSectionHref();
  const pathname = usePathname();
  return href === null || href === pathname;
}
