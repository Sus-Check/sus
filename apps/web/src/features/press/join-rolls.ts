import { SLUG_BAR_HEIGHT } from '@/features/layout/slug-bar-height';
import { getSections } from '@/features/paper/sections';
import { TAKEOVER } from './join-path';
import type { PressRoll, PressScene, PressSize } from './press-scene';
import { RollCanvas } from './roll-canvas';

/** Screens of each page on the roll. The second one shows behind the rollers. */
const SCREENS_PER_PAGE = 2;

/** Joins that keep their picture. The others are painted when the reader comes near. */
const KEPT_ROLLS = 3;

/** The place between two pages, where the paper runs through the press. */
export interface Join {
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
      from: sections[index] as HTMLElement,
      to,
      isStale: true,
    }));
  }

  /** Position on the roll at the top of the screen, where the join starts. */
  get startOnRoll(): number {
    return (SCREENS_PER_PAGE - 1) * this.size.height + SLUG_BAR_HEIGHT;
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
      pages: new RollCanvas(width, height, SCREENS_PER_PAGE * 2),
      paintedScreens: 0,
    };
  }

  private continueJob(job: PaintJob): void {
    if (job.paintedScreens < SCREENS_PER_PAGE * 2) {
      this.paintScreen(job, job.paintedScreens);
      job.paintedScreens += 1;
    } else {
      this.finishJob(job);
    }
  }

  private paintScreen({ join, pages }: PaintJob, screen: number): void {
    const { height } = this.size;
    const { from, to } = join;
    const fromStart = (screen - SCREENS_PER_PAGE) * height;

    pages.paint(
      screen,
      fromStart < 0
        ? { root: from, top: from.offsetHeight + fromStart }
        : { root: to, top: fromStart - TAKEOVER },
    );
  }

  private finishJob({ join, pages }: PaintJob): void {
    join.roll?.texture.dispose();
    join.roll = this.scene.createRoll(pages.canvas, pages.length);
    // The graphics card has its own copy now.
    pages.canvas.width = 0;
    this.job = undefined;
  }
}
