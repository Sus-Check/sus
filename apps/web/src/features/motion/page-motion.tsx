'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect } from 'react';
import { getDocumentKey } from '@/features/layout/pages';
import { clamp } from './easing';
import { onScroll } from './scroll-signal';
import { startSmoothScroll } from './smooth-scroll';
import { useMotion } from './use-setting';

/** Scroll speed, in pixels per frame, at which the plates slip the furthest. */
const FULL_SLIP_SPEED = 60;

/** Smooth scrolling, and color plates that slip at speed. */
export function PageMotion() {
  const documentKey = getDocumentKey(usePathname());
  const isOn = useMotion() === 'on';

  // The old page has to stop before the new one is set to its top.
  useLayoutEffect(() => (isOn ? startSmoothScroll() : undefined), [isOn, documentKey]);

  useEffect(() => {
    if (!isOn) {
      return;
    }

    const root = document.documentElement;
    const stopWatching = onScroll(({ speed }) => {
      const slip = clamp(speed / FULL_SLIP_SPEED, -1, 1);
      root.style.setProperty('--slip', slip.toFixed(2));
    });

    return () => {
      stopWatching();
      root.style.removeProperty('--slip');
    };
  }, [isOn]);

  return null;
}
