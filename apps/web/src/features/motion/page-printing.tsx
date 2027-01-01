'use client';

import { usePathname } from 'next/navigation';
import { useLayoutEffect } from 'react';
import { getDocumentKey } from '@/features/layout/pages';
import { PRINTED_PARTS, printOnScroll } from './print-on-scroll';
import { canPrintOnScroll } from './settings';
import { useMotion } from './use-setting';

function printPage(): (() => void) | undefined {
  if (!canPrintOnScroll()) {
    return undefined;
  }

  const parts = Array.from(
    document.querySelectorAll<HTMLElement>(`[data-sheet] ${PRINTED_PARTS}`),
  ).filter((part) => !part.parentElement?.closest(PRINTED_PARTS));

  return printOnScroll(parts);
}

/**
 * Prints the page as it scrolls into view. Render it next to the page, inside the
 * same Suspense boundary, so it starts after React has taken over the page.
 */
export function PagePrinting() {
  const documentKey = getDocumentKey(usePathname());
  const motion = useMotion();

  useLayoutEffect(() => printPage(), [motion, documentKey]);

  return null;
}
