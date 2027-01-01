import Lenis from 'lenis';
import { limitStep } from './scroll-limit';

/** Share of the way to the wheel's target that the page moves in each frame. */
const FOLLOW = 0.09;

let lenis: Lenis | undefined;
let longestLead = Infinity;

/** Eases the wheel. Returns a function that gives scrolling back to the browser. */
export function startSmoothScroll(): () => void {
  const current: Lenis = new Lenis({
    autoRaf: true,
    lerp: FOLLOW,
    virtualScroll: (wheel) => {
      const lead = current.targetScroll - current.animatedScroll;
      wheel.deltaY = limitStep(wheel.deltaY, lead, longestLead);
      return true;
    },
  });
  lenis = current;

  return () => {
    current.destroy();
    lenis = lenis === current ? undefined : lenis;
  };
}

/**
 * Keeps the wheel from running further ahead of the page than this many pixels, which
 * limits the speed. Without a number, the reader scrolls as fast as they like.
 */
export function limitLead(pixels = Infinity): void {
  longestLead = pixels;
}

/** Has to run when the page has changed length, or the wheel stops at the old end. */
export function measurePage(): void {
  lenis?.resize();
}

/** Goes to a place at once, and stops a scroll that is still under way. */
export function jumpTo(position: number): void {
  measurePage();
  lenis?.scrollTo(position, { immediate: true, force: true });
  window.scrollTo({ top: position, behavior: 'instant' });
}
