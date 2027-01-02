import { mix } from '@/features/motion/easing';
import type { PaperPath, Roller } from './paper-path';
import type { PressSize } from './press-scene';

export const FIELD_OF_VIEW = 35;

/** Length of the rollers, as a share of the width of the paper. */
export const ROLLER_LENGTH = 1.14;

/**
 * Where the camera looks from over the press, in radians from straight ahead. It turns
 * less in a narrow window, where the back of the press would leave the picture.
 */
const TURN = 0.42;
const TILT = 0.5;

/** The point that it looks at then, as shares of the height of the screen. */
const AIM = { y: 0.58, z: -0.3 };

/** Share of the picture that the rollers may fill. The rest is dark margin. */
const FILLED_SHARE = 0.92;

/** How far the camera steps back at most, on top of its usual distance. */
const STEP_BACK = 0.18;

export type Point = [x: number, y: number, z: number];

export interface CameraView {
  /** From 0, over the running paper, to 1, facing the front sheet. */
  view: number;
  /** Side of the press that the camera is on, from 1, the right, to -1, the left. */
  side?: number;
  /** How far the camera steps back, from 0 to 1. */
  distance?: number;
}

export interface CameraPose {
  position: Point;
  target: Point;
}

/** Distance at which one pixel of the front sheet is one pixel of the screen. */
export function getSheetDistance(height: number): number {
  return height / 2 / getSlope();
}

function getSlope(): number {
  return Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
}

/** Direction from the target to the camera. */
function getDirection(turn: number, tilt: number): Point {
  return [
    Math.sin(turn) * Math.cos(tilt),
    Math.sin(tilt),
    Math.cos(turn) * Math.cos(tilt),
  ];
}

/** Places the camera of the press for a window of any shape. */
export class PressCamera {
  private readonly sheetDistance: number;
  private readonly pressDistance: number;
  private readonly aim: Point;
  private readonly turn: number;

  constructor(
    private readonly size: PressSize,
    path: PaperPath,
  ) {
    const { width, height } = size;
    this.turn = TURN * Math.min(1, width / height);
    this.aim = [0, height * AIM.y, height * AIM.z];
    this.sheetDistance = getSheetDistance(height);
    this.pressDistance = Math.max(
      this.sheetDistance,
      ...[path.frontRoller, path.backRoller].flatMap((roller) => [
        this.fitRoller(roller, this.turn),
        this.fitRoller(roller, 0),
      ]),
    );
  }

  getPose({ view, side = 1, distance = 0 }: CameraView): CameraPose {
    const away = 1 - view;
    const direction = getDirection(this.turn * side * away, TILT * away);
    const target = this.aim.map((value) => value * away) as Point;
    const length =
      mix(this.pressDistance, this.sheetDistance, view) +
      distance * STEP_BACK * this.sheetDistance;

    return {
      target,
      position: target.map(
        (value, axis) => value + (direction[axis] as number) * length,
      ) as Point,
    };
  }

  /** Shortest distance from which both ends of a roller are in the picture. */
  private fitRoller(roller: Roller, turn: number): number {
    const { width, height } = this.size;
    const slope = getSlope() * (width / height) * FILLED_SHARE;
    const [x, y, z] = getDirection(turn, TILT);
    const ends = [-1, 1].map((end) => {
      const across = (end * width * ROLLER_LENGTH) / 2;
      const deep = roller.z + roller.radius - this.aim[2];
      const up = roller.y - this.aim[1];
      const aside = Math.abs(across * Math.cos(turn) - deep * Math.sin(turn));
      return aside / slope + across * x + up * y + deep * z;
    });

    return Math.max(...ends);
  }
}
