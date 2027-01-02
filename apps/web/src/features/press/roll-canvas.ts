import { paintPage } from './paint-page';

/** Pixels of one picture. It is as sharp as the screen, unless that takes too much memory. */
const MOST_PIXELS = 24_000_000;

/** Longest side of a picture that most graphics cards accept, in pixels. */
const LONGEST_SIDE = 16_384;

export function getSheet(page: Document = document): HTMLElement | null {
  return page.querySelector<HTMLElement>('[data-sheet]');
}

export interface PageSlice {
  root: HTMLElement;
  /** First line of the page to paint, in pixels. Less than zero starts lower. */
  top: number;
  /** Height to paint. The rest of the page length stays empty. */
  height?: number;
}

/** A canvas that holds page images one below the other, ready for the press. */
export class RollCanvas {
  readonly canvas = document.createElement('canvas');
  private readonly scale: number;

  constructor(
    private readonly width: number,
    readonly pageLength: number,
    private readonly pageCount: number,
  ) {
    const longestSide = Math.max(width, this.length);
    this.scale = Math.min(
      window.devicePixelRatio,
      Math.sqrt(MOST_PIXELS / (width * this.length)),
      LONGEST_SIDE / longestSide,
    );
    this.canvas.width = Math.round(width * this.scale);
    this.canvas.height = Math.round(this.length * this.scale);
    this.fillWithPaper();
  }

  get length(): number {
    return this.pageLength * this.pageCount;
  }

  /** Paints one page length, starting at a position on the roll. */
  paint(position: number, slices: PageSlice[]): void {
    this.drawOnPage(position, (context) => {
      context.fillStyle = getComputedStyle(document.body).backgroundColor;
      context.fillRect(0, 0, this.width, this.pageLength);

      for (const { root, top, height = this.pageLength } of slices) {
        context.save();
        context.beginPath();
        context.rect(0, 0, this.width, height);
        context.clip();
        paintPage(context, root, { top, height });
        context.restore();
      }
    });
  }

  /** Marks the top of a page, where the paper is cut from the page before. */
  paintCutLine(position: number): void {
    this.drawOnPage(position, (context) => {
      context.strokeStyle = getComputedStyle(document.body).color;
      context.setLineDash([6, 5]);
      context.beginPath();
      context.moveTo(0, 1);
      context.lineTo(this.width, 1);
      context.stroke();
    });
  }

  private fillWithPaper(): void {
    const context = this.canvas.getContext('2d');

    if (context) {
      context.fillStyle = getComputedStyle(document.body).backgroundColor;
      context.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  private drawOnPage(
    position: number,
    draw: (context: CanvasRenderingContext2D) => void,
  ): void {
    const context = this.canvas.getContext('2d');

    if (context) {
      context.save();
      context.scale(this.scale, this.scale);
      context.translate(0, position * this.pageLength);
      draw(context);
      context.restore();
    }
  }
}
