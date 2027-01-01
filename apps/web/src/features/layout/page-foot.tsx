import { RegistrationMark } from '@/components/marks';
import { TextArrow } from '@/components/text-arrow';
import { TextLink } from '@/components/text-link';
import { XLink } from '@/components/x-link';
import { getNeighbors, type SitePage } from './pages';

interface PageFootProps {
  page: SitePage;
  /** Names the next page beside the cut line, where the paper runs on. */
  runsOn?: boolean;
}

/** Closes a page with links to the ones before and after it. */
export function PageFoot({ page, runsOn = false }: PageFootProps) {
  const { previousPage, nextPage } = getNeighbors(page);

  return (
    <footer className="px-4 pt-6 pb-16 md:px-8 lg:px-12">
      <nav
        aria-label="Other pages"
        data-print="text"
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
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <p data-print="text" className="agate max-w-prose text-soft">
          Reports are automated. They are not a safety guarantee or financial advice. SUS
          Check is independent and not affiliated with any audited project.
        </p>
        <XLink />
      </div>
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
  );
}
