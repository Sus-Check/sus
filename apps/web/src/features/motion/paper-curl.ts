import type { RollCanvas } from '@/features/press/roll-canvas';

export const CURL_RADIUS = 112;
export const SLUG_BAR_HEIGHT = 48;

const SLICE = 2;

type Edge = 'top' | 'bottom';

interface Curl {
  canvas: HTMLCanvasElement;
  roll: RollCanvas;
  /** Edge of the screen where the paper bends away. */
  edge: Edge;
  /** Radius of the reel in pixels. Zero leaves the paper flat. */
  radius: number;
  /** Line of the roll at the top of the screen, in pixels. */
  position: number;
}

/** Copies the page in thin slices, closer together toward the edge of the reel. */
export function drawCurl({ canvas, roll, edge, radius: size, position }: Curl): void {
  const radius = Math.round(size);
  const context = canvas.getContext('2d');
  const scale = roll.canvas.width / window.innerWidth;

  canvas.style.height = `${radius}px`;
  canvas.width = roll.canvas.width;
  canvas.height = radius * scale;

  if (!context || radius < SLICE) {
    return;
  }

  const inner =
    edge === 'top'
      ? position + radius
      : position + window.innerHeight - SLUG_BAR_HEIGHT - radius;
  const direction = edge === 'top' ? -1 : 1;

  for (let distance = 0; distance < radius; distance += SLICE) {
    const angle = Math.asin(distance / radius);
    const source = inner + direction * angle * radius;
    const offset = edge === 'top' ? radius - distance - SLICE : distance;

    context.drawImage(
      roll.canvas,
      0,
      source * scale,
      canvas.width,
      SLICE * scale,
      0,
      offset * scale,
      canvas.width,
      SLICE * scale + 1,
    );
    context.fillStyle = `rgb(12 11 10 / ${0.85 * (1 - Math.cos(angle)) ** 1.6})`;
    context.fillRect(0, offset * scale, canvas.width, SLICE * scale);
  }
}
