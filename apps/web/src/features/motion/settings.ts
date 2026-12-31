import { createSetting } from './create-setting';

export const editionSetting = createSetting({
  attribute: 'edition',
  values: ['day', 'night'],
  initialValue: `'day'`,
});

/** Off by default for readers whose system asks for reduced motion. */
export const motionSetting = createSetting({
  attribute: 'motion',
  values: ['on', 'off'],
  initialValue: `(matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'on')`,
  frameValue: 'off',
});

export function isMotionOn(): boolean {
  return motionSetting.get() === 'on';
}

/**
 * Printing moves nothing across the screen, so it also runs with motion off. It stops
 * for readers whose system asks for reduced motion, and in a frame that is copied.
 */
export function canPrintOnScroll(): boolean {
  const prefersLessMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isInFrame = window.self !== window.top;

  return !isInFrame && (isMotionOn() || !prefersLessMotion);
}
