'use client';

import { useEffect, useRef } from 'react';
import { useEdition, useMotion } from '@/features/motion/use-setting';
import { JoinPress } from './join-press';
import { useWindowSize } from './use-window-size';

/** Without WebGL the pages follow each other directly. See `motion.css`. */
function closeGaps(): void {
  document.documentElement.dataset.gl = 'off';
}

/** The printing press between two pages. The scroll position runs it, both ways. */
export function PaperPress() {
  const isOn = useMotion() === 'on';
  const edition = useEdition();
  const { width, height } = useWindowSize();
  const holderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOn || !holderRef.current) {
      return;
    }

    const press = new JoinPress(holderRef.current, closeGaps);
    return () => press.dispose();
  }, [isOn, edition, width, height]);

  return (
    <div
      ref={holderRef}
      aria-hidden
      data-paper-press
      className="no-print pointer-events-none invisible fixed inset-x-0 top-0 z-10 h-lvh bg-press data-running:pointer-events-auto"
    />
  );
}
