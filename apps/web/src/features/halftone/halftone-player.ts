import { clamp, easeOut } from '@/features/motion/easing';
import { isMotionOn } from '@/features/motion/settings';
import type { Stage } from './drawing';
import { getHalftonePrinter, type HalftoneInks } from './halftone-printer';
import type { HalftoneScene } from './scenes';

/** The plates are small, because each dot needs only one tone. */
const PLATE_SCALE = 0.4;
const FRAME_TIME = 1000 / 30;
const SLOWEST_FRAME_TIME = 250;

/** A picture may use this share of the time. Slow devices get fewer frames. */
const TIME_SHARE = 0.15;

/** Pictures up to this width get finer dots, so small shapes stay clear. */
const WIDE_PICTURE = 520;
const PRINTING_TIME = 900;
const POINTER_FOLLOW = 0.1;

/** A moment in each scene where the still picture reads well. */
const STILL_TIME = 2.4;

interface HalftonePlayerOptions {
  canvas: HTMLCanvasElement;
  scene: HalftoneScene;
  inks: HalftoneInks;
}

function createPlate(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, context: canvas.getContext('2d') as CanvasRenderingContext2D };
}

/** Plays one halftone picture while it is on the screen. */
export class HalftonePlayer {
  private readonly ink;
  private readonly color;
  private readonly fit: number;
  private readonly size: { width: number; height: number };
  private readonly observer: IntersectionObserver;
  private readonly pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  private frame = 0;
  private lastFrame = 0;
  private frameTime = FRAME_TIME;
  private startedAt = 0;

  constructor(private readonly options: HalftonePlayerOptions) {
    const { canvas, scene } = options;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const scale = Math.min(window.devicePixelRatio, 2);

    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    this.size = { width, height };
    this.fit = Math.max(width / scene.width, height / scene.height);
    this.ink = createPlate(width * PLATE_SCALE, height * PLATE_SCALE);
    this.color = createPlate(width * PLATE_SCALE, height * PLATE_SCALE);

    this.observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        this.play();
      } else {
        this.pause();
      }
    });
    this.observer.observe(canvas);
    window.addEventListener('pointermove', this.followPointer, { passive: true });

    // Also with motion on, because the press copies pictures before they play.
    this.print(STILL_TIME, 1);
  }

  dispose(): void {
    this.pause();
    this.observer.disconnect();
    window.removeEventListener('pointermove', this.followPointer);
  }

  private play(): void {
    if (isMotionOn() && !this.frame) {
      this.startedAt ||= performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  private pause(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private tick = (now: number): void => {
    this.frame = requestAnimationFrame(this.tick);

    if (now - this.lastFrame < this.frameTime) {
      return;
    }

    const startedAt = performance.now();
    const elapsed = Math.max(0, now - this.startedAt);
    this.lastFrame = now;
    this.pointer.x += (this.pointer.targetX - this.pointer.x) * POINTER_FOLLOW;
    this.pointer.y += (this.pointer.targetY - this.pointer.y) * POINTER_FOLLOW;
    this.print(elapsed / 1000, easeOut(clamp(elapsed / PRINTING_TIME)));

    const cost = performance.now() - startedAt;
    this.frameTime = clamp(cost / TIME_SHARE, FRAME_TIME, SLOWEST_FRAME_TIME);
  };

  private followPointer = (event: PointerEvent): void => {
    if (event.pointerType === 'mouse') {
      this.pointer.targetX = (event.clientX / window.innerWidth) * 2 - 1;
      this.pointer.targetY = (event.clientY / window.innerHeight) * 2 - 1;
    }
  };

  private print(time: number, strength: number): void {
    const { canvas, scene, inks } = this.options;
    const contexts = [this.ink.context, this.color.context];

    contexts.forEach((context) => this.preparePlate(context));
    scene.draw(this.createStage(time));
    contexts.forEach((context) => context.restore());

    getHalftonePrinter()?.print(canvas, {
      plates: { ink: this.ink.canvas, color: this.color.canvas },
      inks,
      strength,
      scale: canvas.width / this.size.width,
      pitch: this.size.width > WIDE_PICTURE ? 5 : 3.8,
    });
    canvas.dataset.picture = 'printed';
  }

  /** Scales a plate so that the scene covers its frame from the center. */
  private preparePlate(context: CanvasRenderingContext2D): void {
    const { scene } = this.options;
    const { width, height } = context.canvas;
    const scale = this.fit * PLATE_SCALE;

    context.clearRect(0, 0, width, height);
    context.save();
    context.translate(width / 2, height / 2);
    context.scale(scale, scale);
    context.translate(-scene.width / 2, -scene.height / 2);
  }

  private createStage(time: number): Stage {
    const { canvas, scene } = this.options;
    const box = canvas.getBoundingClientRect();
    const range = window.innerHeight + box.height;

    return {
      ink: this.ink.context,
      color: this.color.context,
      width: scene.width,
      height: scene.height,
      time,
      pointerX: this.pointer.x,
      pointerY: this.pointer.y,
      scroll: isMotionOn() ? clamp(1 - box.bottom / range) : 0.5,
    };
  }
}
