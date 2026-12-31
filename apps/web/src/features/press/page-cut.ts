/** Parts of a page that should stay in one piece. */
const WHOLE_PARTS = [
  'h1',
  'h2',
  'h3',
  'p',
  'li',
  'tr',
  'dl > *',
  'figure',
  'canvas',
  'label',
  'input',
  'select',
  'textarea',
  'a',
  'button',
  '[data-print="box"]',
].join(',');

/** A part above this share of the page may be cut, or little of the page would stay. */
const LONGEST_PART = 0.45;

/** The strip after the footer belongs to the next page. */
function getContentHeight(root: HTMLElement, origin: number): number {
  const footer = root.querySelector('footer');
  return footer ? footer.getBoundingClientRect().bottom - origin : root.offsetHeight;
}

/** Finds the last line, above the limit, where a page can end between two parts. */
export function findPageEnd(root: HTMLElement, limit: number): number {
  const origin = root.getBoundingClientRect().top;
  const parts = Array.from(root.querySelectorAll(WHOLE_PARTS), (part) => {
    const box = part.getBoundingClientRect();
    return { top: box.top - origin, bottom: box.bottom - origin };
  });
  const wholeParts = parts
    .filter(({ top, bottom }) => bottom - top < limit * LONGEST_PART)
    .toSorted((first, second) => second.top - first.top);

  return wholeParts.reduce(
    (end, { top, bottom }) => (top < end && bottom > end ? top : end),
    Math.min(limit, getContentHeight(root, origin)),
  );
}
