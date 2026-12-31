'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { printOnScroll } from './print-on-scroll';
import { canPrintOnScroll } from './settings';
import { useMotion } from './use-setting';

/**
 * Prints the page as it scrolls into view. Render it next to the page, inside the
 * same Suspense boundary, so it starts after React has taken over the page.
 */
export function PagePrinting() {
  const pathname = usePathname();
  const motion = useMotion();

  useEffect(() => (canPrintOnScroll() ? printOnScroll() : undefined), [motion, pathname]);

  return null;
}
