export function clamp(value: number, minimum = 0, maximum = 1): number {
  return Math.min(maximum, Math.max(minimum, value));
}

export function mix(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

/** Starts and ends at rest, without a jolt at either end. */
export function smoothStep(progress: number): number {
  return progress ** 2 * (3 - 2 * progress);
}

export function easeInOut(progress: number): number {
  return progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
}

export function easeOut(progress: number): number {
  return 1 - (1 - progress) ** 3;
}

/**
 * Runs a step for each frame and resolves when the time is over. The step can return
 * `true` to stop early.
 */
export function animate(
  duration: number,
  step: (progress: number) => boolean | void,
): Promise<void> {
  const start = performance.now();

  return new Promise((resolve) => {
    function run() {
      const progress = clamp((performance.now() - start) / duration);
      const isStopped = step(progress) === true;

      if (progress < 1 && !isStopped) {
        requestAnimationFrame(run);
      } else {
        resolve();
      }
    }

    run();
  });
}
