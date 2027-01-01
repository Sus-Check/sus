import { printWithInkBars } from './ink-bars';
import { onScroll } from './scroll-signal';

/** Share of the screen, from the top, at which an element prints. */
const ARRIVAL_LINE = 0.92;

export const PRINTED_PARTS = '[data-print]';

/** Screen heights below the fold that open with the sheet, already printed. */
const PRINTED_IN_FOLD = 1.15;

function opensWithFold(element: Element): boolean {
  const sheet = element.closest('[data-folds]');

  if (!sheet) {
    return false;
  }

  const distance =
    element.getBoundingClientRect().top - sheet.getBoundingClientRect().top;
  return distance < window.innerHeight * PRINTED_IN_FOLD;
}

/** The first screen of a page comes off the press already printed. */
function comesOffPress(element: Element): boolean {
  const gap = element.closest('[data-page]')?.previousElementSibling;

  if (!gap?.clientHeight) {
    return false;
  }

  const top = element.getBoundingClientRect().top - gap.getBoundingClientRect().bottom;
  return top < window.innerHeight;
}

/**
 * Holds back the elements below the screen, then prints each one when it arrives.
 * Headlines print one color plate at a time, and all other text as ink bars.
 */
export function printOnScroll(elements: HTMLElement[]): () => void {
  const running = new Set<() => void>();
  /** Elements that arrived on a folding sheet. They print when it lies flat again. */
  const delayed = new Set<HTMLElement>();
  const observer = new IntersectionObserver(printArrivals, {
    rootMargin: `0px 0px ${-Math.round((1 - ARRIVAL_LINE) * 100)}% 0px`,
  });

  function printArrivals(entries: IntersectionObserverEntry[]) {
    entries
      .filter((entry) => entry.isIntersecting)
      .forEach(({ target }) => {
        const element = target as HTMLElement;
        observer.unobserve(element);

        if (element.closest('[data-folding]')) {
          delayed.add(element);
        } else {
          print(element);
        }
      });
  }

  function print(element: HTMLElement) {
    if (element.dataset.print === 'headline') {
      element.dataset.plate = 'printing';
      element.addEventListener('animationend', finishHeadline);
    } else {
      delete element.dataset.plate;
      running.add(printWithInkBars(element));
    }
  }

  function finishHeadline(event: AnimationEvent) {
    if (event.target === event.currentTarget) {
      const headline = event.currentTarget as HTMLElement;
      headline.removeEventListener('animationend', finishHeadline);
      delete headline.dataset.plate;
    }
  }

  const stopWatching = onScroll(() => {
    if (delayed.size > 0 && !document.querySelector('[data-folding]')) {
      delayed.forEach((element) => observer.observe(element));
      delayed.clear();
    }
  });

  function isBelowScreen(element: Element): boolean {
    return element.getBoundingClientRect().top > window.innerHeight * ARRIVAL_LINE;
  }

  const isHeldBack = (element: Element) =>
    isBelowScreen(element) && !opensWithFold(element) && !comesOffPress(element);

  elements.filter(isHeldBack).forEach((element) => {
    element.dataset.plate = 'waiting';
    observer.observe(element);
  });

  return () => {
    observer.disconnect();
    stopWatching();
    running.forEach((stop) => stop());
    elements.forEach((element) => delete element.dataset.plate);
  };
}
