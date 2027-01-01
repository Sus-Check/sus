'use client';

import { useEffect, useRef } from 'react';
import { RollCanvas } from '@/features/press/roll-canvas';
import { clamp } from './easing';
import { CURL_RADIUS, drawCurl } from './paper-curl';
import { onScroll } from './scroll-signal';
import { useEdition, useMotion } from './use-setting';

const REPAINT_DELAY = 400;

/** Screens before the page at which its picture is painted. */
const NEAR_SCREENS = 2;

/** The reel grows as the reader leaves the end of the page on that side. */
function getRadius(room: number): number {
  return clamp(room * 0.6, 0, CURL_RADIUS);
}

/** Bends the page over a reel at the top and at the foot of the screen. */
export function PaperRoll() {
  const isOn = useMotion() === 'on';
  const edition = useEdition();
  const holderRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLCanvasElement>(null);
  const bottomRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = holderRef.current?.closest<HTMLElement>('[data-page]');
    const top = topRef.current;
    const bottom = bottomRef.current;

    if (!isOn || !root || !top || !bottom) {
      return;
    }

    let roll: RollCanvas | undefined;
    let timer = 0;

    function repaint(page: HTMLElement) {
      roll = new RollCanvas(window.innerWidth, page.offsetHeight, 1);
      roll.paint(0, { root: page, top: 0 });
      window.dispatchEvent(new Event('scroll'));
    }

    function forget() {
      roll = undefined;
      window.dispatchEvent(new Event('scroll'));
    }

    const stopWatching = onScroll((scroll) => {
      const position = scroll.position - root.offsetTop;
      const isNear = position > -window.innerHeight * NEAR_SCREENS;
      const end = root.offsetHeight - position - window.innerHeight;
      const sides = { top: position, bottom: Math.min(end, position) };

      if (roll) {
        const shared = { roll, position };
        drawCurl({ ...shared, canvas: top, edge: 'top', radius: getRadius(sides.top) });
        drawCurl({
          ...shared,
          canvas: bottom,
          edge: 'bottom',
          radius: getRadius(sides.bottom),
        });
      } else if (isNear && !timer) {
        timer = window.setTimeout(() => {
          timer = 0;
          repaint(root);
        }, REPAINT_DELAY);
      }
    });
    window.addEventListener('resize', forget);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', forget);
      stopWatching();
    };
  }, [isOn, edition]);

  const style = 'no-print pointer-events-none fixed inset-x-0 z-[5] w-full';

  return (
    <div ref={holderRef} aria-hidden hidden={!isOn}>
      <canvas ref={topRef} className={`${style} top-0`} />
      <canvas ref={bottomRef} className={`${style} bottom-12`} />
    </div>
  );
}
