'use client';

import Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { clamp } from './easing';
import { onScroll } from './scroll-signal';
import { useMotion } from './use-setting';

/** Scroll speed, in pixels per frame, at which the plates slip the furthest. */
const FULL_SLIP_SPEED = 60;

/** Smooth scrolling, and color plates that slip at speed. */
export function PageMotion() {
  const pathname = usePathname();
  const isOn = useMotion() === 'on';

  useEffect(() => {
    if (!isOn) {
      return;
    }

    const lenis = new Lenis({ autoRaf: true, lerp: 0.12 });
    return () => lenis.destroy();
  }, [isOn, pathname]);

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
