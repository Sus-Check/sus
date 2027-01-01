import { clamp } from '@/features/motion/easing';

/** Part of the screen that a page has to reach to be the current one. */
const READING_LINE = 0.5;

export function getSections(page: Document = document): HTMLElement[] {
  return Array.from(page.querySelectorAll<HTMLElement>('[data-page]'));
}

export function getSection(href: string): HTMLElement | undefined {
  return getSections().find((section) => section.dataset.page === href);
}

export function findCurrentSection(): HTMLElement | undefined {
  const line = window.scrollY + window.innerHeight * READING_LINE;
  return getSections().findLast((section) => section.offsetTop <= line);
}

/** Share of the current page that has passed the screen, or nothing on other pages. */
export function getReadShare(): number | undefined {
  const section = findCurrentSection();

  if (!section) {
    return undefined;
  }

  const distance = Math.max(1, section.offsetHeight - window.innerHeight);
  return clamp((window.scrollY - section.offsetTop) / distance);
}

export function isOnPress(): boolean {
  return Boolean(document.querySelector('[data-paper-press][data-running]'));
}
