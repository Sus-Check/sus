import { clamp, mix, smoothStep } from '@/features/motion/easing';
import type { PressFrame } from './press-scene';

/**
 * Pixels of scrolling in which the press takes over from the flat page, and back. The
 * strip of plain paper above a page, in `motion.css`, has the same height.
 */
export const TAKEOVER = 56;

/** How far the camera goes toward its place low over the paper. */
const CAMERA_TURN = 0.66;
const CAMERA_PULL = 0.9;

/** Part of the way in which the camera leaves the page, and again in which it returns. */
const CAMERA_SHARE = 0.46;

/** Scrolling in which the paper slows down, as a share of the distance it covers. */
const BRAKING_SHARE = 0.4;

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

/** How far the camera has left the flat page, and come back at the end. */
function getLift(progress: number): number {
  const way = Math.min(progress, 1 - progress) / CAMERA_SHARE;
  return smoothStep(clamp(way));
}

/**
 * Moves the paper as fast as the scroll at both ends. In between it slows down to one
 * steady speed, which brings the next page to its place at the end.
 */
function getTravel({ scrolled, length, distance }: JoinPath): number {
  if (scrolled > length / 2) {
    return distance - getTravel({ scrolled: length - scrolled, length, distance });
  }

  const braking = distance * BRAKING_SHARE;
  const steadySpeed = (distance - braking) / (length - braking);
  const way = clamp(scrolled / braking);
  // The distance covered while the speed eases from that of the scroll to the steady one.
  const extra = (1 - steadySpeed) * braking * (way - way ** 3 + way ** 4 / 2);

  return scrolled < 0 ? scrolled : scrolled * steadySpeed + extra;
}

/**
 * Places the camera and the paper between two pages. It depends only on the scroll
 * position, so the press runs back in the same way when the reader scrolls up.
 */
export function getJoinFrame(path: JoinPath): JoinFrame {
  const { scrolled, length } = path;
  const progress = clamp(scrolled / length);
  const lift = getLift(progress);
  const outside = Math.max(-scrolled, scrolled - length, 0);

  return {
    view: mix(1, 1 - CAMERA_TURN, lift),
    distance: lift * CAMERA_PULL,
    // The camera leaves on the right and comes back on the left, so it never stands still.
    side: Math.cos(progress * Math.PI),
    travel: getTravel(path),
    opacity: clamp(1 - outside / TAKEOVER),
  };
}
