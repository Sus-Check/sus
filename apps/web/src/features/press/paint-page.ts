import { paintIcon } from './paint-icon';

interface PaintArea {
  /** First line to paint, in pixels from the top of the root element. */
  top: number;
  height: number;
}

interface Painter {
  context: CanvasRenderingContext2D;
  view: Window & typeof globalThis;
  origin: DOMRect;
  area: PaintArea;
}

interface TextRun {
  text: string;
  left: number;
  top: number;
}

const SCREENED_OPACITY = 0.55;

/**
 * Copies a page onto a canvas, so the press can bend and move it. It paints
 * backgrounds, rules, pictures, and type, which is all that a moving sheet needs.
 */
export function paintPage(
  context: CanvasRenderingContext2D,
  root: HTMLElement,
  area: PaintArea,
): void {
  const view = root.ownerDocument.defaultView ?? window;
  const painter = { context, view, origin: root.getBoundingClientRect(), area };

  context.save();
  context.translate(0, -area.top);
  paintElement(painter, root);
  context.restore();
}

function paintElement(painter: Painter, element: Element): void {
  const style = painter.view.getComputedStyle(element);
  const box = locate(painter, element.getBoundingClientRect());

  const isWaiting = element.getAttribute('data-plate') === 'waiting';

  if ((isInvisible(style, box) && !isWaiting) || isOutside(painter, box)) {
    return;
  }

  paintBackground(painter, style, box);
  paintBorders(painter, style, box);

  if (paintReplaced(painter, element, box)) {
    return;
  }

  element.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      paintText(painter, node as Text, style);
    } else if (node instanceof painter.view.Element) {
      paintElement(painter, node);
    }
  });
}

/** Paints an element that is not made of text and boxes. Returns false for the others. */
function paintReplaced(painter: Painter, element: Element, box: DOMRect): boolean {
  const { context, view } = painter;

  if (element instanceof view.HTMLCanvasElement) {
    paintPicture(painter, element, box);
    return true;
  }

  if (element instanceof view.HTMLImageElement) {
    paintImage(painter, element, box);
    return true;
  }

  if (element instanceof view.SVGSVGElement) {
    paintIcon(context, element, box);
    return true;
  }

  if (isField(painter, element)) {
    paintField(painter, element, box);
    return true;
  }

  return false;
}

/** Also true for text that is kept for screen readers in a box of one pixel. */
function isInvisible(style: CSSStyleDeclaration, box: DOMRect): boolean {
  const isHidden = style.display === 'none' || style.visibility === 'hidden';
  return isHidden || style.opacity === '0' || (box.width === 1 && box.height === 1);
}

function locate({ origin }: Painter, rect: DOMRect): DOMRect {
  return new DOMRect(
    rect.left - origin.left,
    rect.top - origin.top,
    rect.width,
    rect.height,
  );
}

function isOutside({ area }: Painter, box: DOMRect): boolean {
  return box.height > 0 && (box.bottom < area.top || box.top > area.top + area.height);
}

function paintBackground({ context }: Painter, style: CSSStyleDeclaration, box: DOMRect) {
  const isScreened = style.maskImage.startsWith('radial-gradient');

  context.globalAlpha = isScreened ? SCREENED_OPACITY : 1;
  context.fillStyle = style.backgroundColor;
  context.fillRect(box.x, box.y, box.width, box.height);
  context.globalAlpha = 1;
}

function paintBorders({ context }: Painter, style: CSSStyleDeclaration, box: DOMRect) {
  const top = parseFloat(style.borderTopWidth);
  const right = parseFloat(style.borderRightWidth);
  const bottom = parseFloat(style.borderBottomWidth);
  const left = parseFloat(style.borderLeftWidth);

  context.fillStyle = style.borderTopColor;
  context.fillRect(box.x, box.y, box.width, top);
  context.fillStyle = style.borderBottomColor;
  context.fillRect(box.x, box.bottom - bottom, box.width, bottom);
  context.fillStyle = style.borderLeftColor;
  context.fillRect(box.x, box.y, left, box.height);
  context.fillStyle = style.borderRightColor;
  context.fillRect(box.right - right, box.y, right, box.height);
}

function paintPicture({ context }: Painter, picture: HTMLCanvasElement, box: DOMRect) {
  if (picture.width > 0 && picture.height > 0) {
    context.drawImage(picture, box.x, box.y, box.width, box.height);
  }
}

/** An image far down the page loads late, so another copy of it may have to stand in. */
function findLoadedImage(image: HTMLImageElement): HTMLImageElement | undefined {
  return [image, ...document.images].find(
    ({ src, complete, naturalWidth }) =>
      src === image.src && complete && naturalWidth > 0,
  );
}

function paintImage({ context, view }: Painter, image: HTMLImageElement, box: DOMRect) {
  const picture = findLoadedImage(image);

  if (picture) {
    const radius = parseFloat(view.getComputedStyle(image).borderTopLeftRadius) || 0;
    context.save();
    context.beginPath();
    context.roundRect(box.x, box.y, box.width, box.height, radius);
    context.clip();
    context.drawImage(picture, box.x, box.y, box.width, box.height);
    context.restore();
  }
}

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

function isField({ view }: Painter, element: Element): element is Field {
  return (
    element instanceof view.HTMLInputElement ||
    element instanceof view.HTMLTextAreaElement ||
    element instanceof view.HTMLSelectElement
  );
}

function getFieldText(field: Field): string {
  if ('options' in field) {
    return field.selectedOptions[0]?.text ?? '';
  }

  return field.value || field.placeholder;
}

function paintField(painter: Painter, field: Field, box: DOMRect) {
  const { context, view } = painter;
  const style = view.getComputedStyle(field, field.value ? null : '::placeholder');

  context.font = getFont(style);
  context.fillStyle = style.color;
  context.textBaseline = 'middle';
  context.fillText(
    getFieldText(field),
    box.x + parseFloat(view.getComputedStyle(field).paddingLeft) + 1,
    box.y + box.height / 2,
  );
  context.textBaseline = 'alphabetic';
}

function getFont(style: CSSStyleDeclaration): string {
  return `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
}

function paintText(painter: Painter, node: Text, style: CSSStyleDeclaration): void {
  if (!node.data.trim()) {
    return;
  }

  const { context } = painter;
  context.font = getFont(style);
  context.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
  context.fillStyle = style.color;
  context.strokeStyle = style.color;
  context.lineWidth = parseFloat(style.webkitTextStrokeWidth) || 0;

  const ascent = context.measureText('H').fontBoundingBoxAscent;
  const isUppercase = style.textTransform === 'uppercase';

  for (const run of splitIntoLines(painter, node)) {
    const text = isUppercase ? run.text.toUpperCase() : run.text;
    context.fillText(text, run.left, run.top + ascent);

    if (style.textDecorationLine.includes('underline')) {
      context.fillRect(
        run.left,
        run.top + ascent + 2,
        context.measureText(text.trimEnd()).width,
        1,
      );
    }

    if (context.lineWidth > 0 && style.webkitTextStrokeWidth !== '0px') {
      context.strokeText(text, run.left, run.top + ascent);
    }
  }
}

/** Finds where the browser broke the text, by the position of each word. */
function splitIntoLines(painter: Painter, node: Text): TextRun[] {
  const range = node.ownerDocument.createRange();
  const runs: TextRun[] = [];

  for (const match of node.data.matchAll(/\S+\s*/g)) {
    range.setStart(node, match.index);
    range.setEnd(node, match.index + match[0].trimEnd().length);

    const box = locate(painter, range.getBoundingClientRect());
    const line = runs.at(-1);

    if (line && Math.abs(line.top - box.top) < 2) {
      line.text += match[0];
    } else {
      runs.push({ text: match[0], left: box.left, top: box.top });
    }
  }

  return runs;
}
