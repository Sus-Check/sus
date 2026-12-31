import Link from 'next/link';
import { useEffect, useRef, type CSSProperties } from 'react';
import { classNames } from '@/components/class-names';
import { INK_FILLS } from '@/components/tone';
import { network } from '@/data/network';
import { CONTENTS_PANEL_ID } from './contents-provider';
import { SITE_PAGES, type SitePage } from './pages';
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
      <ul className="border-t border-rule lg:grid lg:grid-cols-7 lg:border-t-0 lg:px-9 lg:pb-3">
        {SITE_PAGES.map((page, order) => (
          <li
            key={page.href}
            style={{ '--order': order } as CSSProperties}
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
      <div className="grid border-b border-rule lg:hidden">
        <MotionTool />
      </div>
    </nav>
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
