'use client';

import { Minus, Plus } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, type KeyboardEvent } from 'react';
import { classNames } from '@/components/class-names';
import { INK_FILLS } from '@/components/tone';
import { usePress } from '@/features/press/press-provider';
import { CheckTool } from '@/features/scan/check-tool';
import { ContentsPanel } from './contents-panel';
import { CONTENTS_PANEL_ID, useContents } from './contents-provider';
import { EditionButton } from './edition-button';
import { getPageForPath } from './pages';
import { PressGauge } from './press-gauge';
import { MotionTool, PressViewTool } from './press-tools';

/** The bar fixed to the foot of the page: contents, press tools, and edition. */
export function SlugBar() {
  const { isOpen, toggle, close } = useContents();
  const { frontPage, closePressView } = usePress();
  const openPage = getPageForPath(usePathname());
  const page = frontPage ?? openPage;
  const Icon = isOpen ? Minus : Plus;
  const contentsButtonRef = useRef<HTMLButtonElement>(null);

  function closeOnEscape(event: KeyboardEvent) {
    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      close();
      contentsButtonRef.current?.focus();
    }
  }

  function leaveForPage() {
    close();
    closePressView();
  }

  return (
    <div
      onKeyDown={closeOnEscape}
      data-lenis-prevent={frontPage ? '' : undefined}
      className="no-print agate fixed inset-x-0 bottom-0 z-30"
    >
      <ContentsPanel isOpen={isOpen} activePage={page} onNavigate={leaveForPage} />
      <div className="relative flex h-12 items-stretch border-t border-ink bg-paper md:px-4 lg:px-8">
        <Link
          href="/"
          onClick={leaveForPage}
          className="hidden items-center gap-2 px-4 font-bold whitespace-nowrap uppercase -outline-offset-4 sm:flex"
        >
          <Image
            src="/logo.png"
            alt=""
            width={20}
            height={20}
            unoptimized
            className="size-5 rounded-sm"
          />
          SUS Check
        </Link>
        <button
          ref={contentsButtonRef}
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
        {!frontPage && <PressGauge />}
        <div className="ml-auto flex">
          <CheckTool />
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
