import Lenis from 'lenis';

let lenis: Lenis | undefined;

/** Eases the wheel. Returns a function that gives scrolling back to the browser. */
export function startSmoothScroll(): () => void {
  const current = new Lenis({ autoRaf: true, lerp: 0.12 });
  lenis = current;

  return () => {
    current.destroy();
    lenis = lenis === current ? undefined : lenis;
  };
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
