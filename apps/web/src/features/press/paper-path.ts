import type { PressSize } from './press-scene';

/** Sizes of the press, as shares of the height of the screen. */
const FRONT_ROLLER_HEIGHT = 0.6;
const FRONT_RADIUS = 0.13;
const BACK_RADIUS = 0.045;
const RUN_LENGTH = 1.05;
const BACK_LENGTH = 1.1;
const FRONT_END = 1.7;

const QUARTER_TURN = Math.PI / 2;

/** Rows of the sheet on each straight part and on each bend. */
const STRAIGHT_ROWS = 8;
const BEND_ROWS = 64;

/** A place on the paper, seen from the side of the press. */
export interface PathPoint {
  y: number;
  z: number;
  /** Direction that the printed side faces. */
  normalY: number;
  normalZ: number;
}

export interface Roller {
  y: number;
  z: number;
  radius: number;
}

/**
 * The way of one strip of paper through the press: down behind, under the back roller,
 * forward, over the front roller, and down in front of the reader. Places on the strip
 * are in pixels below the top of the screen, and less than zero above it.
 */
export class PaperPath {
  readonly frontRoller: Roller;
  readonly backRoller: Roller;
  /** The places where one part of the way ends and the next starts, from the front. */
  private readonly frontBend: number;
  private readonly run: number;
  private readonly backBend: number;
  private readonly back: number;

  constructor(private readonly height: PressSize['height']) {
    const frontRadius = height * FRONT_RADIUS;
    const backRadius = height * BACK_RADIUS;
    const runLength = height * RUN_LENGTH;
    const y = height * FRONT_ROLLER_HEIGHT;

    this.frontRoller = { y, z: -frontRadius, radius: frontRadius };
    this.backRoller = {
      y: y + frontRadius + backRadius,
      z: -frontRadius - runLength,
      radius: backRadius,
    };
    this.frontBend = height / 2 - y;
    this.run = this.frontBend - frontRadius * QUARTER_TURN;
    this.backBend = this.run - runLength;
    this.back = this.backBend - backRadius * QUARTER_TURN;
  }

  /** Places for the rows of a sheet. Most of them are on the bends. */
  getRows(): number[] {
    const ends = [
      this.height * FRONT_END,
      this.frontBend,
      this.run,
      this.backBend,
      this.back,
      this.back - this.height * BACK_LENGTH,
    ];
    const rows = ends.slice(1).flatMap((end, part) => {
      const start = ends[part] as number;
      const count = part % 2 ? BEND_ROWS : STRAIGHT_ROWS;
      return Array.from(
        { length: count },
        (_, row) => start + ((end - start) * (row + 1)) / count,
      );
    });

    return [ends[0] as number, ...rows];
  }

  getPoint(place: number): PathPoint {
    if (place > this.frontBend) {
      return { y: this.height / 2 - place, z: 0, normalY: 0, normalZ: 1 };
    }

    if (place > this.run) {
      return this.bendOverFront((this.frontBend - place) / this.frontRoller.radius);
    }

    if (place > this.backBend) {
      const { y, z, radius } = this.frontRoller;
      return { y: y + radius, z: z - (this.run - place), normalY: 1, normalZ: 0 };
    }

    if (place > this.back) {
      return this.bendUnderBack((this.backBend - place) / this.backRoller.radius);
    }

    const { y, z, radius } = this.backRoller;
    return { y: y + this.back - place, z: z - radius, normalY: 0, normalZ: 1 };
  }

  private bendOverFront(angle: number): PathPoint {
    const { y, z, radius } = this.frontRoller;
    const [normalY, normalZ] = [Math.sin(angle), Math.cos(angle)];
    return { y: y + normalY * radius, z: z + normalZ * radius, normalY, normalZ };
  }

  /** The printed side faces the back roller, so the paper lies on its far side. */
  private bendUnderBack(angle: number): PathPoint {
    const { y, z, radius } = this.backRoller;
    const [normalY, normalZ] = [Math.cos(angle), Math.sin(angle)];
    return { y: y - normalY * radius, z: z - normalZ * radius, normalY, normalZ };
  }
}
