export interface ScrollState {
  position: number;
  /** Pixels moved since the last frame, eased back to zero at rest. */
  speed: number;
  /** From 0 at the top of the page to 1 at the end. */
  progress: number;
}

type ScrollListener = (state: ScrollState) => void;

const SPEED_EASING = 0.2;
const RESTING_SPEED = 0.05;

const listeners = new Set<ScrollListener>();
let speed = 0;
let lastPosition = 0;
let frame = 0;

function measure(): ScrollState {
  const position = window.scrollY;
  const distance = document.documentElement.scrollHeight - window.innerHeight;
  const step = position - lastPosition;
  /** A jump of a whole screen is a new page or a link, not the reader's speed. */
  const moved = Math.abs(step) < window.innerHeight ? step : 0;

  speed += (moved - speed) * SPEED_EASING;
  lastPosition = position;

  return { position, speed, progress: distance > 0 ? position / distance : 0 };
}

function update(): void {
  const state = measure();
  listeners.forEach((listener) => listener(state));

  const isMoving = Math.abs(speed) > RESTING_SPEED;
  frame = isMoving ? requestAnimationFrame(update) : 0;

  if (!isMoving) {
    speed = 0;
  }
}

function requestUpdate(): void {
  if (!frame) {
    frame = requestAnimationFrame(update);
  }
}

/** Calls the listener on each frame while the page moves, and once at the start. */
export function onScroll(listener: ScrollListener): () => void {
  if (listeners.size === 0) {
    lastPosition = window.scrollY;
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
  }

  listeners.add(listener);
  requestUpdate();

  return () => {
    listeners.delete(listener);

    if (listeners.size === 0) {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
    }
  };
}
