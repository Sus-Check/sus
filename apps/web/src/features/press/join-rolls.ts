import { SLUG_BAR_HEIGHT } from '@/features/layout/slug-bar-height';
import { getSections } from '@/features/paper/sections';
import { TAKEOVER } from './join-path';
import type { PressRoll, PressScene, PressSize } from './press-scene';
import { RollCanvas, type PageSlice } from './roll-canvas';

/** Screens on the roll above the cut. The press shows all of them behind its rollers. */
const SCREENS_ABOVE = 3;

/** Screens of the next page. It hangs lower than the screen when the camera steps back. */
const SCREENS_BELOW = 2;

const SCREEN_COUNT = SCREENS_ABOVE + SCREENS_BELOW;

/** Joins that keep their picture. The others are painted when the reader comes near. */
const KEPT_ROLLS = 3;

/** The place between two pages, where the paper runs through the press. */
export interface Join {
  /** The page before `from`, which shows at the back of the press if that one is short. */
  before?: HTMLElement;
  from: HTMLElement;
  to: HTMLElement;
  roll?: PressRoll;
  isStale: boolean;
}

/** Scroll position at which the foot of the page is at the foot of the screen. */
export function getJoinStart({ from }: Join, height: number): number {
  return from.offsetTop + from.offsetHeight - height + SLUG_BAR_HEIGHT;
}

/** The press lets go just above the page, so that a page at its top is never covered. */
export function getJoinEnd({ to }: Join): number {
  return to.offsetTop - TAKEOVER;
}

/** A picture that is painted one screen at a time, so that no frame waits for all of it. */
interface PaintJob {
  join: Join;
  pages: RollCanvas;
  paintedScreens: number;
}

/** Keeps pictures of the pages on both sides of each join, ready for the press. */
export class JoinRolls {
  readonly joins: Join[];
  private job?: PaintJob;

  constructor(
    private readonly scene: PressScene,
    private readonly size: PressSize,
  ) {
    const sections = getSections();
    this.joins = sections.slice(1).map((to, index) => ({
      before: sections[index - 1],
      from: sections[index] as HTMLElement,
      to,
      isStale: true,
    }));
  }

  /** Position on the roll at the top of the screen, where the join starts. */
  get startOnRoll(): number {
    return (SCREENS_ABOVE - 1) * this.size.height + SLUG_BAR_HEIGHT;
  }

  /** Position on the roll at the top of the screen, where the join ends. */
  get endOnRoll(): number {
    return SCREENS_ABOVE * this.size.height;
  }

  markStale(changed: (join: Join) => boolean): void {
    this.joins.filter(changed).forEach((join) => (join.isStale = true));
  }

  /** Paints all that is left of a picture at once. */
  paint(join: Join): void {
    if (this.job && this.job.join !== join) {
      this.job.join.isStale = true;
      this.job = undefined;
    }

    this.job ??= this.startJob(join);

    while (this.job) {
      this.continueJob(this.job);
    }
  }

  /** Paints one more screen for the nearest joins. Returns false when all are ready. */
  prepareNext(position: number): boolean {
    const nearestFirst = this.joins.toSorted(
      (first, second) =>
        Math.abs(getJoinEnd(first) - position) - Math.abs(getJoinEnd(second) - position),
    );

    nearestFirst.slice(KEPT_ROLLS).forEach((join) => {
      join.roll?.texture.dispose();
      join.roll = undefined;
      join.isStale = true;
    });

    const next = nearestFirst.slice(0, KEPT_ROLLS).find((join) => join.isStale);
    this.job ??= next && this.startJob(next);

    if (this.job) {
      this.continueJob(this.job);
    }

    return Boolean(this.job ?? next);
  }

  dispose(): void {
    this.joins.forEach((join) => join.roll?.texture.dispose());
  }

  private startJob(join: Join): PaintJob {
    const { width, height } = this.size;
    // A change from here on makes the picture stale again.
    join.isStale = false;
    return {
      join,
      pages: new RollCanvas(width, height, SCREEN_COUNT),
      paintedScreens: 0,
    };
  }

  private continueJob(job: PaintJob): void {
    if (job.paintedScreens < SCREEN_COUNT) {
      this.paintScreen(job, job.paintedScreens);
      job.paintedScreens += 1;
    } else {
      this.finishJob(job);
    }
  }

  private paintScreen({ join, pages }: PaintJob, screen: number): void {
    const { before, from, to } = join;
    const fromCut = (screen - SCREENS_ABOVE) * this.size.height;

    if (fromCut >= 0) {
      pages.paint(screen, [{ root: to, top: fromCut - TAKEOVER }]);
      return;
    }

    const top = from.offsetHeight + fromCut;
    const slices: PageSlice[] = [{ root: from, top }];

    if (before && top < TAKEOVER) {
      slices.push({ root: before, top: before.offsetHeight + TAKEOVER + top });
    }

    pages.paint(screen, slices);
  }

  private finishJob({ join, pages }: PaintJob): void {
    join.roll?.texture.dispose();
    join.roll = this.scene.createRoll(pages.canvas, pages.length);
    // The graphics card has its own copy now.
    pages.canvas.width = 0;
    this.job = undefined;
  }
}
