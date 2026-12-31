const TICK = 1_000;

const listeners = new Set<() => void>();
let currentTime = 0;
let timer: ReturnType<typeof setInterval> | undefined;

function tick(): void {
  currentTime = Date.now();
  listeners.forEach((listener) => listener());
}

/** A shared clock that only runs while a component is listening. */
export const clock = {
  getTime(): number {
    currentTime ||= Date.now();
    return currentTime;
  },

  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    timer ??= setInterval(tick, TICK);

    return () => {
      listeners.delete(listener);

      if (listeners.size === 0) {
        clearInterval(timer);
        timer = undefined;
        currentTime = 0;
      }
    };
  },
};
