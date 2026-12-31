'use client';

import { useEffect, useRef } from 'react';
import { onScroll } from '@/features/motion/scroll-signal';

const TICK_COUNT = 9;
const FULL_SPEED = 90;
const COPIES_PER_PIXEL = 180;

/** Shows how far the reader is, and how fast the press runs while they scroll. */
export function PressGauge() {
  const needleRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(
    () =>
      onScroll(({ speed, progress }) => {
        const pace = Math.abs(speed);
        const isRunning = pace > 12;
        const copies = Math.round((pace * COPIES_PER_PIXEL) / 100) * 100;

        needleRef.current?.style.setProperty(
          'width',
          `${Math.min(100, 6 + (pace / FULL_SPEED) * 94)}%`,
        );

        if (textRef.current) {
          textRef.current.textContent = isRunning
            ? `${copies.toLocaleString('en-US')} copies an hour`
            : `${Math.round(progress * 100)}% read`;
        }
      }),
    [],
  );

  return (
    <div aria-hidden className="hidden items-center gap-3 px-4 xl:flex">
      <span className="relative flex w-24 justify-between">
        {Array.from({ length: TICK_COUNT }, (_, tick) => (
          <span key={tick} className="h-2.5 w-px bg-rule" />
        ))}
        <span ref={needleRef} className="absolute top-1 left-0 h-0.5 bg-ink" />
      </span>
      <span ref={textRef} className="whitespace-nowrap tabular-nums">
        0% read
      </span>
    </div>
  );
}
