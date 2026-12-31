type Context = CanvasRenderingContext2D;

export interface Stage {
  /** Plate printed in the main ink. */
  ink: Context;
  /** Plate printed in the color. */
  color: Context;
  width: number;
  height: number;
  /** Seconds since the picture started. */
  time: number;
  /** Pointer position across the picture, from -1 to 1. */
  pointerX: number;
  pointerY: number;
  /** From 0, entering at the foot of the screen, to 1, leaving at the top. */
  scroll: number;
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function tone(darkness: number): string {
  return `rgb(0 0 0 / ${darkness})`;
}

/** Removes ink, which leaves bare paper. */
export function clearInk(context: Context, drawShape: () => void): void {
  context.save();
  context.globalCompositeOperation = 'destination-out';
  context.fillStyle = tone(1);
  drawShape();
  context.restore();
}

interface Circle {
  x: number;
  y: number;
  radius: number;
}

export function fillCircle(context: Context, { x, y, radius }: Circle) {
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
}

/** Moves the drawing origin and turns it for the length of one drawing. */
export function place(
  context: Context,
  { x, y, turn = 0, scale = 1 }: { x: number; y: number; turn?: number; scale?: number },
  draw: () => void,
): void {
  context.save();
  context.translate(x, y);
  context.rotate(turn);
  context.scale(scale, scale);
  draw();
  context.restore();
}

export function withShadow(context: Context, draw: () => void, strength = 0.8): void {
  context.save();
  context.shadowColor = tone(strength);
  context.shadowBlur = 16;
  context.shadowOffsetX = 7;
  context.shadowOffsetY = 8;
  draw();
  context.restore();
}

const WORD_LENGTHS = [46, 22, 58, 34, 14, 50, 28, 40, 18, 62, 30, 24];

/** Rows of blocks that read as lines of type or code. */
export function drawLines(
  context: Context,
  box: Box,
  { lineHeight = 27, size = 11, darkness = 0.85, seed = 0 } = {},
): void {
  context.fillStyle = tone(darkness);
  let word = seed;

  for (let y = box.y; y + size <= box.y + box.height; y += lineHeight) {
    let x = box.x;

    while (x < box.x + box.width) {
      const length = WORD_LENGTHS[word % WORD_LENGTHS.length] ?? 30;
      const end = Math.min(x + length, box.x + box.width);
      context.fillRect(x, y, end - x, size);
      x += length + 9;
      word += 1;
    }
  }
}

interface LoupeOptions {
  x: number;
  y: number;
  radius: number;
  /** Draws what the glass shows, already enlarged. */
  drawView: () => void;
}

/** A reading glass that enlarges what lies under it. */
export function drawLoupe({ ink, color }: Stage, options: LoupeOptions): void {
  const { x, y, radius, drawView } = options;

  withShadow(ink, () => {
    ink.strokeStyle = tone(0.95);
    ink.lineCap = 'round';
    ink.lineWidth = radius * 0.3;
    ink.beginPath();
    ink.moveTo(x + radius * 0.8, y + radius * 0.8);
    ink.lineTo(x + radius * 1.9, y + radius * 1.9);
    ink.stroke();
    ink.fillStyle = tone(0.95);
    fillCircle(ink, { x, y, radius: radius * 1.16 });
  });

  clearInk(ink, () => fillCircle(ink, { x, y, radius }));
  color.fillStyle = tone(0.85);
  fillCircle(color, { x, y, radius });

  ink.save();
  ink.beginPath();
  ink.arc(x, y, radius, 0, Math.PI * 2);
  ink.clip();
  ink.translate(x, y);
  ink.scale(1.8, 1.8);
  ink.translate(-x, -y);
  drawView();
  ink.restore();
}
