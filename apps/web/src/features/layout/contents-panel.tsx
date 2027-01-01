import Link from 'next/link';
import { useEffect, useRef, type CSSProperties } from 'react';
import { classNames } from '@/components/class-names';
import { INK_FILLS } from '@/components/tone';
import { network } from '@/data/network';
import { CONTENTS_PANEL_ID } from './contents-provider';
import { MAIN_PAGES, RECORD_PAGES, type SitePage } from './pages';
import { MotionTool } from './press-tools';

interface ContentsPanelProps {
  isOpen: boolean;
  activePage: SitePage;
  onNavigate: () => void;
}

export function ContentsPanel({ isOpen, activePage, onNavigate }: ContentsPanelProps) {
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isOpen) {
      panelRef.current?.focus({ preventScroll: true });
    }
  }, [isOpen]);

  const links = { activePage, onNavigate };

  return (
    <nav
      ref={panelRef}
      id={CONTENTS_PANEL_ID}
      tabIndex={-1}
      aria-label="Contents"
      data-open={isOpen}
      inert={!isOpen}
      data-lenis-prevent
      className="contents-panel absolute outline-none inset-x-0 bottom-12 max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-ink bg-paper"
    >
      <p className="flex justify-between px-4 py-3 md:px-8 lg:px-12">
        <span className="label">In this edition</span>
        <span>{network.name}</span>
      </p>
      <div className="border-t border-rule lg:grid lg:grid-cols-[5fr_2fr] lg:border-t-0 lg:px-9 lg:pb-3">
        <ContentsGroup pages={MAIN_PAGES} className="lg:grid-cols-5" {...links} />
        <p className="label px-4 pt-5 pb-2 md:px-8 lg:hidden">More</p>
        <ContentsGroup
          pages={RECORD_PAGES}
          firstOrder={MAIN_PAGES.length}
          className="border-t border-rule lg:grid-cols-2 lg:border-t-0"
          {...links}
        />
      </div>
      <div className="grid border-b border-rule lg:hidden">
        <MotionTool />
      </div>
    </nav>
  );
}

interface ContentsGroupProps {
  pages: readonly SitePage[];
  /** Place of the first page in the order in which the links appear. */
  firstOrder?: number;
  activePage: SitePage;
  onNavigate: () => void;
  className: string;
}

function ContentsGroup({
  pages,
  firstOrder = 0,
  activePage,
  onNavigate,
  className,
}: ContentsGroupProps) {
  return (
    <ul className={classNames('lg:grid', className)}>
      {pages.map((page, index) => (
        <li
          key={page.href}
          style={{ '--order': firstOrder + index } as CSSProperties}
          className="border-b border-rule lg:border-r lg:border-b-0"
        >
          <ContentsLink
            page={page}
            isActive={page === activePage}
            onNavigate={onNavigate}
          />
        </li>
      ))}
    </ul>
  );
}

interface ContentsLinkProps {
  page: SitePage;
  isActive: boolean;
  onNavigate: () => void;
}

function ContentsLink({ page, isActive, onNavigate }: ContentsLinkProps) {
  return (
    <Link
      href={page.href}
      onClick={onNavigate}
      className={classNames(
        'flex h-full items-center gap-3 px-4 py-3 -outline-offset-4 md:px-8 lg:flex-col lg:items-start lg:gap-1.5 lg:px-3',
        isActive ? 'bg-ink text-paper' : 'hover:bg-shade',
      )}
    >
      <span
        aria-hidden
        className={classNames(
          'contents-patch h-4 w-7 lg:w-full',
          isActive ? 'bg-paper' : INK_FILLS[page.color],
          !isActive && 'screened',
        )}
      />
      <span className="contents-text headline order-2 grow text-2xl">{page.title}</span>
      <span className="label order-3 lg:order-1">{page.tag}</span>
      <span className="contents-text order-4 hidden font-text italic lg:block">
        {page.summary}
      </span>
    </Link>
  );
}
