export interface WordBox {
  /** Position in pixels from the corner of the element that holds the text. */
  left: number;
  top: number;
  width: number;
  height: number;
  /** Color of the paper or ink behind the word. */
  ground: string;
}

const CLEAR_COLOR = 'rgba(0, 0, 0, 0)';
const WORD = /\S+\s*/g;

function findGround(element: Element | null): string {
  for (let current = element; current; current = current.parentElement) {
    const color = getComputedStyle(current).backgroundColor;

    if (color !== CLEAR_COLOR) {
      return color;
    }
  }

  return getComputedStyle(document.body).backgroundColor;
}

/** Text for screen readers sits in a box of one pixel. */
function isVisible(element: Element | null): boolean {
  return Boolean(element && element.clientWidth !== 1);
}

function measureWords(node: Text, corner: DOMRect): WordBox[] {
  const range = document.createRange();
  const ground = findGround(node.parentElement);

  return Array.from(node.data.matchAll(WORD), (match) => {
    range.setStart(node, match.index);
    range.setEnd(node, match.index + match[0].length);
    const box = range.getBoundingClientRect();

    return {
      left: box.left - corner.left,
      top: box.top - corner.top,
      width: box.width,
      height: box.height,
      ground,
    };
  });
}

/** Finds the place of every word in an element, in reading order. */
export function findWordBoxes(element: HTMLElement): WordBox[] {
  const corner = element.getBoundingClientRect();
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const boxes: WordBox[] = [];

  while (walker.nextNode()) {
    const node = walker.currentNode as Text;

    if (node.data.trim() && isVisible(node.parentElement)) {
      boxes.push(...measureWords(node, corner));
    }
  }

  return boxes.filter((box) => box.width > 0);
}
