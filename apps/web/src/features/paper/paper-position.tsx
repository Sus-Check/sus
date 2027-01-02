'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { getPageForPath, getTabTitle } from '@/features/layout/pages';
import { onScroll } from '@/features/motion/scroll-signal';
import { jumpTo, measurePage } from '@/features/motion/smooth-scroll';
import { useMotion } from '@/features/motion/use-setting';
import { findCurrentSection, getSection } from './sections';
import { OFFSET_STATE } from './start-position-script';

/** Milliseconds without scrolling after which the place is saved. */
const SAVE_DELAY = 200;

function getSavedOffset(): number {
  const offset: unknown = window.history.state?.[OFFSET_STATE];
  return typeof offset === 'number' ? offset : 0;
}

/** Keeps the place in this history entry, for a reload or a way back. */
function saveOffset(): void {
  const section = findCurrentSection();

  if (section) {
    const offset = Math.round(window.scrollY - section.offsetTop);
    window.history.replaceState({ ...window.history.state, [OFFSET_STATE]: offset }, '');
  }
}

/** Gives the address of the page that the reader has scrolled to. */
function showAddress(href: string, search: string, push = false): void {
  const title = getTabTitle(getPageForPath(href));
  const nextUrl = href + search;

  if (push) {
    window.history.pushState(null, '', nextUrl);
  } else {
    window.history.replaceState(null, '', nextUrl);
  }

  document.title = title ? `${title} | SUS Check` : 'SUS Check';
}

/** In a frame that is copied, this would take the focus from the reader's own page. */
function goToSection(href: string): void {
  const section = window.self === window.top && getSection(href);

  if (section && isPlacedByScript()) {
    measurePage();
    startKeyboardAt(section);
  } else if (section) {
    section.focus({ preventScroll: true });
    jumpTo(section.offsetTop + getSavedOffset());
  }
}

/** The first Tab goes to this page, unless the reader is already somewhere. */
function startKeyboardAt(section: HTMLElement): void {
  if (section.offsetTop > 0 && document.activeElement === document.body) {
    section.focus({ preventScroll: true });
  }
}

/** True once, when the page has just loaded. The reader may have scrolled since. */
function isPlacedByScript(): boolean {
  const { dataset } = document.documentElement;
  const isPlaced = 'placed' in dataset;
  delete dataset.placed;
  return isPlaced;
}

/**
 * Stays at the same line when fonts change the length of the pages above. Most browsers
 * do this themselves, and doing it twice would move the page away.
 */
function followFonts(): void {
  if (CSS.supports('overflow-anchor', 'auto')) {
    return;
  }

  const section = findCurrentSection();
  const top = section?.offsetTop ?? 0;

  void document.fonts.ready.then(() => {
    const moved = section ? section.offsetTop - top : 0;

    if (moved !== 0) {
      jumpTo(window.scrollY + moved);
    }
  });
}

/** Jumps immediately to another section on the strip without a server round-trip. */
function isModifiedClick(event: MouseEvent): boolean {
  return (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  );
}

/** Ties the address to the place on the strip, in both directions. */
export function PaperPosition() {
  const pathname = usePathname();
  const isOn = useMotion() === 'on';
  const shownHref = useRef<string>(undefined);
  const wasOn = useRef(isOn);
  const offset = useRef(0);

  useLayoutEffect(() => {
    const isFromScroll = shownHref.current === pathname;
    shownHref.current = pathname;

    if (!isFromScroll) {
      goToSection(pathname);
    }
  }, [pathname]);

  // The room for the press and for the fold comes and goes with the motion.
  useLayoutEffect(() => {
    const section = shownHref.current && getSection(shownHref.current);

    if (section && isOn !== wasOn.current) {
      jumpTo(section.offsetTop + Math.min(offset.current, section.offsetHeight));
    }

    wasOn.current = isOn;
  }, [isOn]);

  useEffect(followFonts, []);

  useEffect(() => {
    function handlePaperLinkClick(event: MouseEvent): void {
      if (isModifiedClick(event) || !(event.target instanceof Element)) {
        return;
      }

      const link = event.target.closest('a');
      if (
        !link ||
        link.target === '_blank' ||
        link.hasAttribute('download') ||
        link.origin !== window.location.origin ||
        link.closest('[data-stays]')
      ) {
        return;
      }

      const section = getSection(link.pathname);
      if (!section) {
        return;
      }

      event.preventDefault();
      const isNewLocation =
        link.pathname + link.search !== window.location.pathname + window.location.search;
      shownHref.current = link.pathname;
      showAddress(link.pathname, link.search, isNewLocation);
      section.focus({ preventScroll: true });
      jumpTo(section.offsetTop);
    }

    document.addEventListener('click', handlePaperLinkClick);
    return () => document.removeEventListener('click', handlePaperLinkClick);
  }, []);

  useEffect(() => {
    let saveTimer = 0;
    /** Options of each page, such as a chosen tab, for when the reader comes back. */
    const searches = new Map<string, string>();
    let lastPosition = -1;
    const stopWatching = onScroll(({ position }) => {
      // Pages can change length without a scroll, which is not a move of the reader.
      if (position === lastPosition) {
        return;
      }

      lastPosition = position;
      const section = findCurrentSection();
      const href = section?.dataset.page;

      if (section && href) {
        offset.current = position - section.offsetTop;
      }

      if (href && href !== shownHref.current) {
        searches.set(window.location.pathname, window.location.search);
        shownHref.current = href;
        showAddress(href, searches.get(href) ?? '');
      }

      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(saveOffset, SAVE_DELAY);
    });

    return () => {
      stopWatching();
      window.clearTimeout(saveTimer);
    };
  }, []);

  return null;
}
