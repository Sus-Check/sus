import { clamp, mix } from '@/features/motion/easing';
import type { PressFrame } from './press-scene';

/**
 * Pixels of scrolling in which the press takes over from the flat page, and back. The
 * strip of plain paper above a page, in `motion.css`, has the same height.
 */
export const TAKEOVER = 56;

/** How far the camera goes toward its place low over the paper. */
const CAMERA_TURN = 0.66;
const CAMERA_PULL = 0.9;

interface JoinPath {
  /** Pixels scrolled since the foot of the page reached the foot of the screen. */
  scrolled: number;
  /** Pixels of scrolling until the next page fills the screen. */
  length: number;
  /** Pixels between the two places on the paper. */
  distance: number;
}

export interface JoinFrame extends PressFrame {
  /** From 0, where the real page shows, to 1. */
  opacity: number;
}

/** Moves the paper as fast as the scroll at both ends, and slower on the press. */
function getTravel({ scrolled, length, distance }: JoinPath): number {
  const progress = scrolled / length;

  if (progress <= 0) {
    return scrolled;
  }

  if (progress >= 1) {
    return distance + scrolled - length;
  }

  const settled = progress ** 2 * (3 - 2 * progress);
  const run = progress * (1 - progress) * (1 - 2 * progress);
  return distance * settled + length * run;
}

/**
 * Places the camera and the paper between two pages. It depends only on the scroll
 * position, so the press runs back in the same way when the reader scrolls up.
 */
export function getJoinFrame(path: JoinPath): JoinFrame {
  const { scrolled, length } = path;
  const lift = Math.sin(clamp(scrolled / length) * Math.PI) ** 2;
  const outside = Math.max(-scrolled, scrolled - length, 0);

  return {
    view: mix(1, 1 - CAMERA_TURN, lift),
    distance: lift * CAMERA_PULL,
    travel: getTravel(path),
    opacity: clamp(1 - outside / TAKEOVER),
  };
}
