import { SLUG_BAR_HEIGHT } from '@/features/motion/paper-curl';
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

/** Keeps pictures of the pages on both sides of each join, ready for the press. */
export class JoinRolls {
  readonly joins: Join[];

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

  paint(join: Join): void {
    const { width, height } = this.size;
    const pages = new RollCanvas(width, height, SCREENS_PER_PAGE * 2);

    for (let screen = 0; screen < SCREENS_PER_PAGE; screen += 1) {
      const foot = join.from.offsetHeight - (SCREENS_PER_PAGE - screen) * height;
      pages.paint(screen, { root: join.from, top: foot });
      pages.paint(SCREENS_PER_PAGE + screen, {
        root: join.to,
        top: screen * height - TAKEOVER,
      });
    }

    join.roll?.texture.dispose();
    join.roll = this.scene.createRoll(pages.canvas, pages.length);
    join.isStale = false;
    // The graphics card has its own copy now.
    pages.canvas.width = 0;
  }

  /** Paints the nearest join that needs it. Returns false when all are ready. */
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

    if (next) {
      this.paint(next);
    }

    return Boolean(next);
  }

  dispose(): void {
    this.joins.forEach((join) => join.roll?.texture.dispose());
  }
}
