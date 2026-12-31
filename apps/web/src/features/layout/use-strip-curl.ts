import { useEffect, type RefObject } from 'react';
import { clamp } from '@/features/motion/easing';
import { CURL_RADIUS, drawCurl, SLUG_BAR_HEIGHT } from '@/features/motion/paper-curl';
import { onScroll } from '@/features/motion/scroll-signal';
import { RollCanvas } from '@/features/press/roll-canvas';

/** Share of the screen in which the paper lies flat again before the page opens. */
const FLATTENING = 0.4;

interface StripCurlOptions {
  stripRef: RefObject<HTMLElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  isOn: boolean;
}

/** Bends the next page over a reel above the bottom bar while it comes into view. */
export function useStripCurl({ stripRef, canvasRef, isOn }: StripCurlOptions): void {
  useEffect(() => {
    const strip = stripRef.current;
    const canvas = canvasRef.current;

    if (!isOn || !strip || !canvas) {
      return;
    }

    let roll: RollCanvas | undefined;

    function forgetRoll() {
      roll = undefined;
    }

    function paintRoll(root: HTMLElement): RollCanvas {
      const newRoll = new RollCanvas(
        window.innerWidth,
        window.innerHeight + CURL_RADIUS,
        1,
      );
      newRoll.paint(0, { root, top: 0 });
      return newRoll;
    }

    const stopWatching = onScroll(() => {
      const { top } = strip.getBoundingClientRect();
      const visible = window.innerHeight - SLUG_BAR_HEIGHT - top;
      const flatness = clamp(top / (window.innerHeight * FLATTENING));
      const radius = clamp(visible, 0, CURL_RADIUS) * flatness;

      canvas.hidden = radius === 0;

      if (radius > 0) {
        roll ??= paintRoll(strip);
        drawCurl({ canvas, roll, edge: 'bottom', radius, position: -top });
      }
    });

    window.addEventListener('resize', forgetRoll);

    return () => {
      stopWatching();
      window.removeEventListener('resize', forgetRoll);
    };
  }, [stripRef, canvasRef, isOn]);
}
