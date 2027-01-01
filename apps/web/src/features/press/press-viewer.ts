import { SITE_PAGES } from '@/features/layout/pages';
import { clamp } from '@/features/motion/easing';
import { editionSetting, isMotionOn } from '@/features/motion/settings';
import { loadPages, wait } from './load-pages';
import { findPageEnd } from './page-cut';
import type { PressScene, PressSize } from './press-scene';
import { RollCanvas } from './roll-canvas';

interface PressViewerOptions {
  canvas: HTMLCanvasElement;
  size: PressSize;
  startIndex: number;
  onPageChange: (index: number) => void;
}

const VIEW = 0.62;

/** A narrow sheet needs a camera that is closer to stay readable. */
const WIDE_VIEW_DISTANCE = 0.6;
const NARROW_VIEW_DISTANCE = -0.3;

/** Length of a page on the roll, and the part above it that stays in view. */
const PAGE_HEIGHTS = 1.5;
const PAGE_OFFSET = 0.12;

const FOLLOW = 0.12;
const LONGEST_BLUR = 160;
const HAND_SPEED = 1.4;

/** Share of a page that the reader has to move before the next one comes. */
const TURN_SHARE = 0.2;
const REST_TIME = 160;

const PAGE_COUNT = SITE_PAGES.length;

function wrapIndex(index: number): number {
  return ((index % PAGE_COUNT) + PAGE_COUNT) % PAGE_COUNT;
}

/** Lists the open page first, then the pages around it from near to far. */
function listNearestFirst(startIndex: number): number[] {
  const steps = Array.from({ length: PAGE_COUNT }, (_, order) =>
    order % 2 ? Math.ceil(order / 2) : -order / 2,
  );
  return steps.map((step) => wrapIndex(startIndex + step));
}

/** Shows all pages on one roll and moves it by the reader's hand. */
export class PressViewer {
  private readonly pageLength = Math.round(window.innerHeight * PAGE_HEIGHTS);
  private readonly roll = new RollCanvas(window.innerWidth, this.pageLength, PAGE_COUNT);
  private readonly distance: number;
  private scene?: PressScene;
  private frame = 0;
  private restTimer = 0;
  private position: number;
  private target: number;
  /** The page in front, counted along the endless roll. */
  private page: number;
  private isDisposed = false;
  /** Counts the times the pages were painted, so that only the last one goes on. */
  private paintRun = 0;
  private readonly stopWatchingEdition: () => void;

  constructor(private readonly options: PressViewerOptions) {
    const { width, height } = options.size;
    this.distance = width > height ? WIDE_VIEW_DISTANCE : NARROW_VIEW_DISTANCE;
    this.page = options.startIndex;
    this.target = this.page * this.pageLength;
    this.position = this.target - this.pageLength;
    this.stopWatchingEdition = editionSetting.subscribe(() => void this.paintPages());
    void this.start();
  }

  push(distance: number): void {
    window.clearTimeout(this.restTimer);
    this.target += distance * HAND_SPEED;
  }

  /** For input without a clear end, such as a wheel. */
  pushThenSettle(distance: number): void {
    this.push(distance);
    this.restTimer = window.setTimeout(() => this.settle(), REST_TIME);
  }

  /** Stops with a whole page in front. A small move springs back. */
  settle(): void {
    const moved = this.target / this.pageLength - this.page;
    const isTurned = Math.abs(moved) > TURN_SHARE;
    const pages = isTurned
      ? Math.sign(moved) * Math.max(1, Math.round(Math.abs(moved)))
      : 0;

    this.turn(pages);
  }

  turn(pages: number): void {
    window.clearTimeout(this.restTimer);
    this.page += pages;
    this.target = this.page * this.pageLength;
    this.options.onPageChange(wrapIndex(this.page));
  }

  dispose(): void {
    this.isDisposed = true;
    this.stopWatchingEdition();
    window.clearTimeout(this.restTimer);
    cancelAnimationFrame(this.frame);
    this.scene?.dispose();
  }

  private async start(): Promise<void> {
    const { PressScene } = await import('./press-scene');

    if (this.isDisposed) {
      return;
    }

    this.scene = new PressScene(this.options.canvas, this.options.size);
    this.scene.addBackSheet();
    this.scene.setRoll(this.roll.canvas, this.roll.length);
    this.draw();
    await this.paintPages();
  }

  private async paintPages(): Promise<void> {
    const run = ++this.paintRun;
    await loadPages(async (pages) => {
      for (const index of listNearestFirst(wrapIndex(this.page))) {
        const root = pages[index];

        if (root && !this.isDisposed && run === this.paintRun) {
          const height = findPageEnd(root, this.pageLength);
          this.roll.paint(index, { root, top: 0, height });
          this.roll.paintCutLine(index);
          this.scene?.setRoll(this.roll.canvas, this.roll.length);
          await wait(0);
        }
      }
    });
  }

  private draw = (): void => {
    const step = (this.target - this.position) * (isMotionOn() ? FOLLOW : 1);
    this.position += step;
    this.scene?.render({
      view: VIEW,
      distance: this.distance,
      travel: this.position - this.options.size.height * PAGE_OFFSET,
      blur: isMotionOn() ? clamp(Math.abs(step) * 1.5, 0, LONGEST_BLUR) : 0,
    });
    this.frame = requestAnimationFrame(this.draw);
  };
}
