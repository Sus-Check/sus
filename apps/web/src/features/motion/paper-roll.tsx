'use client';

import { useEffect, useRef } from 'react';
import { getSheet, RollCanvas } from '@/features/press/roll-canvas';
import { clamp } from './easing';
import { CURL_RADIUS, drawCurl } from './paper-curl';
import { onScroll } from './scroll-signal';
import { useEdition, useMotion } from './use-setting';

const REPAINT_DELAY = 400;

/** The reel grows as the reader leaves the end of the page on that side. */
function getRadius(room: number): number {
  return clamp(room * 0.6, 0, CURL_RADIUS);
}

/** Bends the page over a reel at the top and at the foot of the screen. */
export function PaperRoll() {
  const isOn = useMotion() === 'on';
  const edition = useEdition();
  const topRef = useRef<HTMLCanvasElement>(null);
  const bottomRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = getSheet();
    const top = topRef.current;
    const bottom = bottomRef.current;

    if (!isOn || !root || !top || !bottom) {
      return;
    }

    let roll: RollCanvas | undefined;

    function repaint() {
      if (root) {
        roll = new RollCanvas(window.innerWidth, root.offsetHeight, 1);
        roll.paint(0, { root, top: 0 });
        window.dispatchEvent(new Event('scroll'));
      }
    }

    const timer = window.setTimeout(repaint, REPAINT_DELAY);
    window.addEventListener('resize', repaint);

    const stopWatching = onScroll(({ position }) => {
      if (roll) {
        const end = roll.length - position - window.innerHeight;
        drawCurl({
          canvas: top,
          roll,
          edge: 'top',
          radius: getRadius(position),
          position,
        });
        drawCurl({
          canvas: bottom,
          roll,
          edge: 'bottom',
          radius: getRadius(end),
          position,
        });
      }
    });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', repaint);
      stopWatching();
    };
  }, [isOn, edition]);

  const style = 'no-print pointer-events-none fixed inset-x-0 z-[5] w-full';

  return (
    <div aria-hidden hidden={!isOn}>
      <canvas ref={topRef} className={`${style} top-0`} />
      <canvas ref={bottomRef} className={`${style} bottom-12`} />
    </div>
  );
}
