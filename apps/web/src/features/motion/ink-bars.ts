import { clamp } from './easing';
import { findWordBoxes, type WordBox } from './word-boxes';

const PLATES = ['--cyan', '--magenta', '--yellow', '--ink'];

/** Milliseconds that one bar stays before its word shows. */
const BAR_TIME = 380;

/** Milliseconds in which all bars of an element appear, one after the other. */
const LONGEST_SPREAD = 480;
const WORD_DELAY = 16;

/** Share of the line height that a bar fills. */
const BAR_SHARE = 0.55;
const MAXIMUM_SCALE = 2;

function createOverlay(element: HTMLElement): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const box = element.getBoundingClientRect();
  const scale = Math.min(window.devicePixelRatio, MAXIMUM_SCALE);

  canvas.width = Math.round(box.width * scale);
  canvas.height = Math.round(box.height * scale);
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = 'no-print ink-bars';
  canvas.style.left = `${box.left + window.scrollX}px`;
  canvas.style.top = `${box.top + window.scrollY}px`;
  canvas.style.width = `${box.width}px`;
  canvas.style.height = `${box.height}px`;
  canvas.getContext('2d')?.scale(scale, scale);

  return canvas;
}

/** Leaves out a plate that would not show on the color behind the word. */
function pickPlate(word: WordBox, order: number, plates: string[]): string {
  const plate = plates[order % plates.length] as string;
  return plate === word.ground ? (plates[0] as string) : plate;
}

function readPlates(): string[] {
  const probe = document.createElement('span');
  document.body.append(probe);

  const plates = PLATES.map((name) => {
    probe.style.color = `var(${name})`;
    return getComputedStyle(probe).color;
  });
  probe.remove();

  return plates;
}

function drawWord(context: CanvasRenderingContext2D, word: WordBox, plate?: string) {
  const { left, top, width, height } = word;
  context.fillStyle = word.ground;
  context.fillRect(left, top, width, height);

  if (plate) {
    const barHeight = height * BAR_SHARE;
    context.fillStyle = plate;
    context.fillRect(left, top + (height - barHeight) / 2, width, barHeight);
  }
}

/**
 * Prints the text of an element: each word is first a bar of ink, then type. The bars
 * are drawn on a layer above the page, so the page itself never changes. Returns a
 * function that ends the effect early.
 */
export function printWithInkBars(element: HTMLElement): () => void {
  const words = findWordBoxes(element);
  const canvas = createOverlay(element);
  const context = canvas.getContext('2d');
  const plates = readPlates();
  const delay = Math.min(WORD_DELAY, LONGEST_SPREAD / Math.max(1, words.length));
  const duration = delay * words.length + BAR_TIME;
  const start = performance.now();
  let frame = 0;

  function stop() {
    cancelAnimationFrame(frame);
    canvas.remove();
  }

  function draw() {
    const elapsed = performance.now() - start;

    if (!context || clamp(elapsed / duration) === 1) {
      stop();
      return;
    }

    context.clearRect(0, 0, canvas.width, canvas.height);
    words.forEach((word, order) => {
      const age = elapsed - order * delay;

      if (age < BAR_TIME) {
        drawWord(context, word, age > 0 ? pickPlate(word, order, plates) : undefined);
      }
    });
    frame = requestAnimationFrame(draw);
  }

  document.body.append(canvas);
  draw();

  return stop;
}
