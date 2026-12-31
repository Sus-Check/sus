import { printWithInkBars } from './ink-bars';
import { onScroll } from './scroll-signal';

const ARRIVAL_LINE = 0.92;

/** Screen heights below the fold that open with the sheet, already printed. */
const PRINTED_IN_FOLD = 1.15;

function isBelowScreen(element: Element): boolean {
  return element.getBoundingClientRect().top > window.innerHeight * ARRIVAL_LINE;
}

function opensWithFold(element: Element): boolean {
  const sheet = element.closest('[data-folds]');

  if (!sheet) {
    return false;
  }

  const distance =
    element.getBoundingClientRect().top - sheet.getBoundingClientRect().top;
  return distance < window.innerHeight * PRINTED_IN_FOLD;
}

/**
 * Holds back every `data-print` element below the screen, then prints it when it
 * arrives. Headlines print one color plate at a time, and all other text as ink bars.
 */
export function printOnScroll(): () => void {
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

  const elements = document.querySelectorAll<HTMLElement>('main [data-print]');

  elements.forEach((element) => {
    if (isBelowScreen(element) && !opensWithFold(element)) {
      element.dataset.plate = 'waiting';
      observer.observe(element);
    }
  });

  return () => {
    observer.disconnect();
    stopWatching();
    running.forEach((stop) => stop());
    elements.forEach((element) => delete element.dataset.plate);
  };
}
