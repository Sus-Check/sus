import { animate, clamp, easeInOut, easeOut, mix } from '@/features/motion/easing';
import type { PressScene } from './press-scene';
import { getSheet, RollCanvas } from './roll-canvas';

const OPENING_TIME = 3200;
const OPENING_PAGES = 14;

/** Moment in the opening when the pictures on the page have finished printing. */
const PICTURES_READY = 0.45;
const LANDING_TIME = 750;
const LONGEST_WAIT = 4000;

/** Travel in pixels per millisecond while one page makes way for the next. */
const RUNNING_SPEED = 6;
const ACCELERATION_TIME = 260;
const FRAME_TIME = 16;

/** Milliseconds of travel that a moving sheet smears over. */
const EXPOSURE = 26;

function getScreen() {
  return { width: window.innerWidth, height: window.innerHeight };
}

async function createScene(canvas: HTMLCanvasElement): Promise<PressScene> {
  const { PressScene } = await import('./press-scene');
  return new PressScene(canvas, getScreen());
}

const INPUT_EVENTS = ['keydown', 'pointerdown', 'wheel'] as const;

/** A reader who starts to use the page should not have to wait for the press. */
function onReaderInput(listener: () => void): () => void {
  INPUT_EVENTS.forEach((name) => window.addEventListener(name, listener));
  return () => INPUT_EVENTS.forEach((name) => window.removeEventListener(name, listener));
}

/** Loads the 3D code ahead of the first page change. */
export function preparePress(): void {
  void import('./press-scene');
}

/**
 * Follows the paper through the press until the current page fills the screen.
 * The caller disposes of the scene once it is out of sight.
 */
export async function runOpening(
  canvas: HTMLCanvasElement,
  onFirstFrame: () => void,
): Promise<PressScene | null> {
  const root = getSheet();

  if (!root) {
    return null;
  }

  const [scene] = await Promise.all([createScene(canvas), document.fonts.ready]);
  const { width, height } = getScreen();
  const roll = new RollCanvas(width, height, 2);
  const paintRoll = () => {
    roll.paint(0, [{ root, top: window.scrollY }]);
    roll.paint(1, [{ root, top: window.scrollY + height }]);
    scene.setRoll(roll.canvas, roll.length);
  };
  paintRoll();

  let lastTravel = 0;
  let isSkipped = false;
  let hasPictures = false;
  const stopListening = onReaderInput(() => (isSkipped = true));

  await animate(OPENING_TIME, (progress) => {
    const travel = height * OPENING_PAGES * (1 - easeOut(progress));
    const blur = progress === 0 ? height : Math.abs(lastTravel - travel) * 1.6;
    lastTravel = travel;
    scene.render({ view: easeInOut(progress), travel, blur });

    if (progress === 0) {
      onFirstFrame();
    }

    if (progress > PICTURES_READY && !hasPictures) {
      hasPictures = true;
      paintRoll();
    }

    return isSkipped;
  });

  stopListening();

  return scene;
}

/** Runs the old page off the screen and brings the new one in. */
export async function runPageChange(
  canvas: HTMLCanvasElement,
  nextPage: Promise<void>,
): Promise<PressScene | null> {
  const root = getSheet();

  if (!root) {
    return null;
  }

  const { width, height } = getScreen();
  const roll = new RollCanvas(width, height, 2);
  roll.paint(0, [{ root, top: window.scrollY }]);
  roll.paint(1, [{ root, top: window.scrollY + height }]);

  const scene = await createScene(canvas);
  scene.setRoll(roll.canvas, roll.length);

  let travel = 0;
  let distance = 0;
  let hasArrived = false;
  void nextPage.then(() => (hasArrived = true));

  await animate(LONGEST_WAIT, (progress) => {
    const elapsed = progress * LONGEST_WAIT;
    const power = clamp(elapsed / ACCELERATION_TIME);

    travel += RUNNING_SPEED * power * FRAME_TIME;
    distance = easeInOut(power);
    scene.render({ view: 1, travel, distance, blur: RUNNING_SPEED * power * EXPOSURE });

    return hasArrived && power === 1;
  });

  const newRoot = getSheet() ?? root;
  roll.paint(1, [{ root: newRoot, top: window.scrollY }]);
  scene.setRoll(roll.canvas, roll.length);

  const landing = (Math.ceil(travel / roll.length) + 1) * roll.length + height;

  await animate(LANDING_TIME, (progress) => {
    const eased = easeOut(progress);
    scene.render({
      view: 1,
      travel: mix(travel, landing, eased),
      distance: distance * (1 - easeInOut(progress)),
      blur: RUNNING_SPEED * EXPOSURE * (1 - eased),
    });
  });

  return scene;
}
