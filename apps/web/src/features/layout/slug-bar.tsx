'use client';

import { Minus, Plus } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { KeyboardEvent } from 'react';
import { classNames } from '@/components/class-names';
import { INK_FILLS } from '@/components/tone';
import { ContentsPanel } from './contents-panel';
import { CONTENTS_PANEL_ID, useContents } from './contents-provider';
import { EditionButton } from './edition-button';
import { getPageForPath } from './pages';
import { PressGauge } from './press-gauge';
import { MotionTool, PressViewTool } from './press-tools';

/** The bar fixed to the foot of the page: contents, press tools, and edition. */
export function SlugBar() {
  const { isOpen, toggle, close } = useContents();
  const page = getPageForPath(usePathname());
  const Icon = isOpen ? Minus : Plus;

  function closeOnEscape(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      close();
    }
  }

  return (
    <div
      onKeyDown={closeOnEscape}
      className="no-print agate fixed inset-x-0 bottom-0 z-30"
    >
      <ContentsPanel isOpen={isOpen} activePage={page} onNavigate={close} />
      <div className="relative flex h-12 items-stretch border-t border-ink bg-paper md:px-4 lg:px-8">
        <Link
          href="/"
          className="hidden items-center px-4 font-bold whitespace-nowrap uppercase -outline-offset-4 sm:flex"
        >
          SUS Check
        </Link>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={CONTENTS_PANEL_ID}
          onClick={toggle}
          className={classNames(
            'flex items-center gap-2 border-rule px-4 whitespace-nowrap -outline-offset-4 sm:border-x',
            isOpen ? 'bg-ink text-paper' : 'hover:bg-shade',
          )}
        >
          <span
            aria-hidden
            className={classNames('h-3 w-5', isOpen ? 'bg-paper' : INK_FILLS[page.color])}
          />
          <b className="uppercase">Contents</b>
          <span className="hidden md:inline">
            {page.tag} · {page.title}
          </span>
          <Icon key={String(isOpen)} aria-hidden className="size-3.5" />
        </button>
        <PressGauge />
        <div className="ml-auto flex">
          <PressViewTool />
          <span className="hidden lg:flex">
            <MotionTool />
          </span>
          <EditionButton />
        </div>
      </div>
    </div>
  );
}
