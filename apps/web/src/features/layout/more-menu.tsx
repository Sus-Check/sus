'use client';

import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';
import { classNames } from '@/components/class-names';
import { getTabStyle, TabFace } from './tab';
import { RECORD_PAGES, type SitePage } from './pages';

/** The last tab of the main menu. It opens a list of the pages that keep the records. */
export function MoreMenu({ activePage }: { activePage: SitePage }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const openPage = RECORD_PAGES.find((page) => page === activePage);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const closeOutside = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [isOpen]);

  function closeOnEscape(event: KeyboardEvent) {
    if (event.key === 'Escape' && isOpen) {
      setIsOpen(false);
      buttonRef.current?.focus();
    }
  }

  function closeOnLeave(event: FocusEvent) {
    const isLeaving =
      event.relatedTarget && !menuRef.current?.contains(event.relatedTarget);

    if (isLeaving) {
      setIsOpen(false);
    }
  }

  return (
    <div
      ref={menuRef}
      onKeyDown={closeOnEscape}
      onBlur={closeOnLeave}
      className="relative"
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
        className={getTabStyle(Boolean(openPage))}
      >
        <TabFace color={openPage?.color ?? 'rule'}>
          {openPage ? `More: ${openPage.title}` : 'More'}
          <ChevronDown
            aria-hidden
            className={classNames('size-4 transition-transform', isOpen && 'rotate-180')}
          />
        </TabFace>
      </button>
      <ul
        id={listId}
        hidden={!isOpen}
        className="absolute top-full right-0 z-20 mt-1 w-72 divide-y divide-rule border border-ink bg-paper"
      >
        {RECORD_PAGES.map((page) => (
          <li key={page.href}>
            <Link
              href={page.href}
              aria-current={page === activePage ? 'page' : undefined}
              onClick={() => setIsOpen(false)}
              className={classNames(
                'agate block px-4 py-3 -outline-offset-4',
                page === activePage ? 'bg-ink text-paper' : 'hover:bg-shade',
              )}
            >
              <b className="block">{page.title}</b>
              {page.summary}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
