function readNumbers(shape: Element, names: string[]): number[] {
  return names.map((name) => Number(shape.getAttribute(name) ?? 0));
}

function createLine(points: number[], isClosed: boolean): Path2D {
  const path = new Path2D();

  for (let index = 0; index + 1 < points.length; index += 2) {
    path.lineTo(points[index] as number, points[index + 1] as number);
  }

  if (isClosed) {
    path.closePath();
  }

  return path;
}

function createCircle(shape: Element): Path2D {
  const [x = 0, y = 0, radius = 0] = readNumbers(shape, ['cx', 'cy', 'r']);
  const path = new Path2D();
  path.arc(x, y, radius, 0, Math.PI * 2);
  return path;
}

function createBox(shape: Element): Path2D {
  const [x = 0, y = 0, width = 0, height = 0, radius = 0] = readNumbers(shape, [
    'x',
    'y',
    'width',
    'height',
    'rx',
  ]);
  const path = new Path2D();
  path.roundRect(x, y, width, height, radius);
  return path;
}

function readPoints(shape: Element): number[] {
  return (shape.getAttribute('points') ?? '')
    .trim()
    .split(/[\s,]+/)
    .map(Number);
}

const SHAPES: Record<string, (shape: Element) => Path2D> = {
  path: (shape) => new Path2D(shape.getAttribute('d') ?? ''),
  circle: createCircle,
  rect: createBox,
  line: (shape) => createLine(readNumbers(shape, ['x1', 'y1', 'x2', 'y2']), false),
  polyline: (shape) => createLine(readPoints(shape), false),
  polygon: (shape) => createLine(readPoints(shape), true),
};

/** Draws an SVG icon on a canvas, with the colors it has on the page. */
export function paintIcon(
  context: CanvasRenderingContext2D,
  icon: SVGSVGElement,
  box: DOMRect,
): void {
  const { width, height } = icon.viewBox.baseVal;

  if (!width || !height || !box.width) {
    return;
  }

  context.save();
  context.translate(box.x, box.y);
  context.scale(box.width / width, box.height / height);
  context.lineCap = 'round';
  context.lineJoin = 'round';

  for (const shape of icon.querySelectorAll('*')) {
    const path = SHAPES[shape.tagName]?.(shape);
    const style = icon.ownerDocument.defaultView?.getComputedStyle(shape);

    if (path && style) {
      paintShape(context, path, style);
    }
  }

  context.restore();
}

function paintShape(
  context: CanvasRenderingContext2D,
  path: Path2D,
  style: CSSStyleDeclaration,
): void {
  if (style.fill !== 'none') {
    context.fillStyle = style.fill;
    context.fill(path);
  }

  if (style.stroke !== 'none') {
    context.strokeStyle = style.stroke;
    context.lineWidth = parseFloat(style.strokeWidth);
    context.stroke(path);
  }
}
