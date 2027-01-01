import { clamp } from './easing';

/** The smooth scroll leaves a wheel event without distance to the browser. */
const SHORTEST_STEP = 0.01;

/**
 * Shortens a wheel step, so that the page is never more than `longestLead` pixels behind
 * the wheel. A lead that is longer already stays, and runs out without a jolt.
 */
export function limitStep(step: number, lead: number, longestLead: number): number {
  if (step === 0) {
    return 0;
  }

  const longest = Math.max(longestLead, Math.abs(lead));
  const allowed = clamp(lead + step, -longest, longest) - lead;
  return Math.sign(step) * Math.max(Math.abs(allowed), SHORTEST_STEP);
}
