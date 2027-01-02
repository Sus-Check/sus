'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { clamp, easeInOut } from './easing';
import { SLUG_BAR_HEIGHT } from '@/features/layout/slug-bar-height';
import { onScroll } from './scroll-signal';
import { useMotion } from './use-setting';

interface FoldSheetProps {
  top: ReactNode;
  bottom: ReactNode;
}

/** Screen heights of scrolling that the fold takes. */
const FOLD_LENGTH = 1.15;
// The other 0.53 is the `fold-room` in `motion.css`.

/** Part of the fold in which the lower half swings open. */
const OPENING_START = 0.34;
const OPENING_LENGTH = 0.5;

const FOLDED_ANGLE = -176;
const LIFT_DISTANCE = 1050;

/** A page folded in half. It lifts off the screen and opens as the reader scrolls. */
export function FoldSheet({ top, bottom }: FoldSheetProps) {
  const isOn = useMotion() === 'on';
  const outerRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const backdrop = backdropRef.current;
    const stage = stageRef.current;
    const sheet = sheetRef.current;
    const lower = bottomRef.current;

    if (!isOn || !outer || !backdrop || !stage || !sheet || !lower) {
      return;
    }

    const stopWatching = onScroll(({ position }) => {
      const height = window.innerHeight;
      const outerTop = outer.offsetTop;
      const start = Math.max(
        outerTop,
        outerTop + lower.offsetTop - height + SLUG_BAR_HEIGHT,
      );
      const hold = outer.offsetHeight - stage.offsetHeight;
      const progress = clamp((position - start) / (height * FOLD_LENGTH));
      const shift = progress * hold;
      const center = position - outerTop + height / 2;

      stage.style.perspective = '1700px';
      stage.style.perspectiveOrigin = `50% ${center}px`;
      sheet.style.transformOrigin = `50% ${center - shift}px`;
      foldPage({ progress, shift, backdrop, sheet, lower });
    });

    return () => {
      stopWatching();
      [outer, stage, sheet, lower, backdrop].forEach((element) =>
        element.removeAttribute('style'),
      );
    };
  }, [isOn]);

  return (
    <div ref={outerRef} className="fold-room relative z-0 -mx-4 md:-mx-8 lg:-mx-12">
      <div
        ref={backdropRef}
        aria-hidden
        className="no-print pointer-events-none fixed inset-0 bg-press opacity-0"
      />
      <div ref={stageRef} className="relative">
        <div ref={sheetRef} className="relative transform-3d">
          <div className="flow-root bg-paper px-4 md:px-8 lg:px-12">{top}</div>
          <div
            ref={bottomRef}
            data-folds={isOn || undefined}
            className="relative flow-root origin-top bg-paper px-4 md:px-8 lg:px-12"
          >
            {bottom}
          </div>
        </div>
      </div>
    </div>
  );
}

interface FoldState {
  progress: number;
  shift: number;
  backdrop: HTMLElement;
  sheet: HTMLElement;
  lower: HTMLElement;
}

function foldPage({ progress, shift, backdrop, sheet, lower }: FoldState): void {
  const isFolding = progress > 0 && progress < 1;
  const lift = Math.sin(progress * Math.PI);
  const opening = easeInOut(clamp((progress - OPENING_START) / OPENING_LENGTH));

  sheet.toggleAttribute('data-folding', isFolding);
  sheet.toggleAttribute('data-unfolded', progress === 1);
  backdrop.style.opacity = isFolding ? '1' : '0';
  sheet.style.transform = isFolding
    ? `translateY(${shift}px) translateZ(${-lift * LIFT_DISTANCE}px) rotateX(${lift * 16}deg) rotateY(${lift * -18}deg) rotateZ(${lift * 1.5}deg)`
    : `translateY(${shift}px)`;
  lower.style.transform = isFolding ? `rotateX(${FOLDED_ANGLE * (1 - opening)}deg)` : '';
  lower.style.clipPath = isFolding ? 'inset(0 0 calc(100% - 115vh) 0)' : '';
  lower.style.filter = isFolding ? `brightness(${0.45 + 0.55 * opening})` : '';
}
