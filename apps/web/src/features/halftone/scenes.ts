import { easeInOut, easeOut, mix, clamp } from '@/features/motion/easing';
import {
  clearInk,
  drawLines,
  drawLoupe,
  fillCircle,
  place,
  tone,
  withShadow,
  type Stage,
} from './drawing';

export type SceneName =
  'contract' | 'audit' | 'finding' | 'stamp' | 'clock' | 'pencil' | 'candle' | 'bell';

export interface HalftoneScene {
  /** Size of the drawing. It is cropped to fit its frame. */
  width: number;
  height: number;
  draw: (stage: Stage) => void;
}

const LIGHT_GROUND = 0.12;

function fillGround({ ink, width, height }: Stage, darkness = LIGHT_GROUND): void {
  ink.fillStyle = tone(darkness);
  ink.fillRect(-width, -height, width * 3, height * 3);
}

/** Goes there and back, and rests at both ends. */
function swing(time: number, period: number): number {
  const phase = (time / period) % 2;
  return easeInOut(phase < 1 ? phase : 2 - phase);
}

/** A contract under a reading glass. Sheet, sun, and glass move at their own speed. */
function drawContract(stage: Stage): void {
  const { ink, color, width, height, time, pointerX, pointerY, scroll } = stage;
  const drift = scroll - 0.5;

  fillGround(stage, 0.52);

  const sunX = width * 0.66 + pointerX * 14;
  const sunY = height * 0.52 + drift * 190;
  clearInk(ink, () => fillCircle(ink, { x: sunX, y: sunY, radius: height * 0.42 }));
  color.fillStyle = tone(1);
  fillCircle(color, { x: sunX, y: sunY, radius: height * 0.42 });

  const sheet = {
    x: width * 0.42 + pointerX * 34,
    y: height * 0.52 - drift * 90 + pointerY * 12,
    turn: -0.13 + pointerX * 0.05 + Math.sin(time * 0.7) * 0.015,
  };

  color.save();
  color.globalCompositeOperation = 'destination-out';
  place(color, sheet, () => color.fillRect(-170, -235, 340, 470));
  color.restore();

  withShadow(ink, () => place(ink, sheet, () => ink.fillRect(-170, -235, 340, 470)));
  clearInk(ink, () => place(ink, sheet, () => ink.fillRect(-170, -235, 340, 470)));

  const drawSheet = () =>
    place(ink, sheet, () => {
      ink.fillStyle = tone(0.95);
      ink.fillRect(-140, -205, 280, 44);
      drawLines(ink, { x: -140, y: -138, width: 280, height: 340 }, { seed: 3 });
    });

  drawSheet();
  drawLoupe(stage, {
    x: sheet.x + mix(-40, 90, swing(time, 4.5)) + pointerX * 40,
    y: sheet.y + 40 + Math.sin(time * 0.9) * 55 + pointerY * 40,
    radius: 88,
    drawView: drawSheet,
  });
}

/** The glass goes to and fro over lines of code. */
function drawAudit(stage: Stage): void {
  const { ink, width, height, time, pointerX, pointerY } = stage;
  const drawCode = () =>
    drawLines(ink, { x: 60, y: 34, width: width - 120, height: height - 50 });

  fillGround(stage);
  drawCode();
  drawLoupe(stage, {
    x: mix(150, width - 210, swing(time, 5)) + pointerX * 24,
    y: height * 0.42 + Math.sin(time * 1.6) * 34 + pointerY * 16,
    radius: 56,
    drawView: drawCode,
  });
}

/** A flag marks one line. The cloth moves in the wind. */
function drawFinding(stage: Stage): void {
  const { ink, color, width, height, time, pointerX } = stage;
  const poleX = width * 0.45;
  const sway = pointerX * 0.06 + Math.sin(time * 1.3) * 0.02;

  fillGround(stage);
  drawLines(ink, { x: 40, y: 44, width: width - 90, height: height - 60 }, { seed: 5 });

  const drawCloth = (context: CanvasRenderingContext2D) => {
    context.beginPath();
    context.moveTo(0, -190);

    for (let x = 0; x <= 170; x += 10) {
      context.lineTo(x, -190 + Math.sin(x / 26 - time * 5) * (x / 14));
    }

    context.lineTo(138, -140 + Math.sin(5.3 - time * 5) * 9);

    for (let x = 170; x >= 0; x -= 10) {
      context.lineTo(x, -92 + Math.sin(x / 26 - time * 5) * (x / 14));
    }

    context.fill();
  };

  const flag = { x: poleX, y: height * 0.86, turn: 0.06 + sway };
  withShadow(ink, () => place(ink, flag, () => drawCloth(ink)), 0.6);
  clearInk(ink, () => place(ink, flag, () => drawCloth(ink)));
  ink.fillStyle = tone(0.22);
  place(ink, flag, () => drawCloth(ink));
  color.fillStyle = tone(1);
  place(color, flag, () => drawCloth(color));

  ink.fillStyle = tone(1);
  place(ink, flag, () => ink.fillRect(-5, -200, 9, 205));
}

/** The rubber stamp comes down and leaves its mark. */
function drawStamp(stage: Stage): void {
  const { ink, color, width, height, time } = stage;
  const cycle = (time % 4.2) / 4.2;
  const isMarked = cycle > 0.3;
  const down = cycle < 0.3 ? easeInOut(cycle / 0.3) : 1 - easeOut((cycle - 0.3) / 0.3);
  const markX = width * 0.38;

  fillGround(stage);

  if (isMarked) {
    ink.fillStyle = tone(0.95 * clamp((1 - cycle) * 8));
    fillCircle(ink, { x: markX, y: height / 2, radius: 88 });
    clearInk(ink, () => fillCircle(ink, { x: markX, y: height / 2, radius: 72 }));
    color.fillStyle = tone(clamp((1 - cycle) * 8));
    fillCircle(color, { x: markX, y: height / 2, radius: 74 });
    ink.strokeStyle = tone(clamp((1 - cycle) * 8));
    ink.lineWidth = 17;
    ink.beginPath();
    ink.moveTo(markX - 34, height / 2 + 2);
    ink.lineTo(markX - 8, height / 2 + 28);
    ink.lineTo(markX + 38, height / 2 - 28);
    ink.stroke();
  }

  const stampX = mix(width * 0.72, markX, easeInOut(clamp(down * 1.4)));
  const stampY = height * 0.62 - 60 * Math.sin(clamp(down) * Math.PI) + 14 * down;

  withShadow(ink, () =>
    place(ink, { x: stampX, y: stampY, scale: 1 + (1 - down) * 0.06 }, () => {
      ink.fillStyle = tone(0.92);
      fillCircle(ink, { x: 0, y: -110, radius: 34 });
      ink.fillRect(-15, -92, 30, 74);
      ink.fillRect(-70, -26, 140, 34);
      ink.fillStyle = tone(0.6);
      ink.fillRect(-78, 10, 156, 14);
    }),
  );
}

/** A clock whose hands run ahead: requests wait their turn. */
function drawClock(stage: Stage): void {
  const { ink, width, height, time, pointerX } = stage;
  const x = width / 2 + pointerX * 12;
  const y = height / 2;

  fillGround(stage);
  drawLines(ink, { x: 40, y: 40, width: width - 80, height: height - 50 }, { seed: 7 });

  withShadow(ink, () => {
    ink.fillStyle = tone(0.95);
    fillCircle(ink, { x, y, radius: 104 });
  });
  clearInk(ink, () => fillCircle(ink, { x, y, radius: 88 }));

  ink.fillStyle = tone(0.95);

  for (let hour = 0; hour < 12; hour += 1) {
    place(ink, { x, y, turn: (hour * Math.PI) / 6 }, () => ink.fillRect(-4, -80, 8, 17));
  }

  place(ink, { x, y, turn: time * 0.9 }, () => ink.fillRect(-5, -66, 10, 76));
  place(ink, { x, y, turn: time * 0.075 + 2 }, () => ink.fillRect(-6, -46, 12, 54));
  fillCircle(ink, { x, y, radius: 10 });
}

/** A blue pencil strikes a word out and writes above it. */
function drawPencil(stage: Stage): void {
  const { ink, color, width, height, time, pointerX } = stage;
  const cycle = (time % 6) / 6;
  const strike = easeInOut(clamp(cycle / 0.25));
  const note = easeInOut(clamp((cycle - 0.32) / 0.25));
  const startX = width * 0.3;
  const lineY = height * 0.55;

  fillGround(stage);
  drawLines(ink, { x: 40, y: 34, width: width - 80, height: height - 50 }, { seed: 2 });

  color.strokeStyle = tone(1);
  color.lineWidth = 9;
  color.lineCap = 'round';
  color.beginPath();
  color.moveTo(startX, lineY);
  color.lineTo(startX + 190 * strike, lineY - 4);
  color.stroke();

  const noteEnd = { x: startX + 20 + 150 * note, y: lineY - 44 };
  clearInk(ink, () => ink.fillRect(startX + 4, lineY - 62, 178 * note, 34));
  color.beginPath();
  color.moveTo(startX + 20, lineY - 44);

  for (let x = 0; x <= 150 * note; x += 5) {
    color.lineTo(startX + 20 + x, lineY - 44 + Math.sin(x / 7) * 10);
  }

  color.stroke();

  const isWriting = note > 0;
  const tip = isWriting
    ? { x: noteEnd.x, y: noteEnd.y + Math.sin((150 * note) / 7) * 10 }
    : { x: startX + 190 * strike, y: lineY - 4 };
  const pencil = { ...tip, turn: -0.62 + pointerX * 0.08 };
  const drawBody = (context: CanvasRenderingContext2D) =>
    context.fillRect(44, -19, 420, 38);

  withShadow(ink, () => place(ink, pencil, () => drawBody(ink)));
  clearInk(ink, () => place(ink, pencil, () => drawBody(ink)));
  color.fillStyle = tone(1);
  place(color, pencil, () => drawBody(color));

  place(ink, pencil, () => {
    ink.fillStyle = tone(0.42);
    ink.fillRect(44, 6, 420, 13);
    ink.fillStyle = tone(0.9);
    ink.beginPath();
    ink.moveTo(0, 0);
    ink.lineTo(46, -19);
    ink.lineTo(46, 19);
    ink.fill();
  });
}

/** A candle in the dark. Its flame leans away from the pointer. */
function drawCandle(stage: Stage): void {
  const { ink, color, width, height, time, pointerX } = stage;
  const x = width / 2;
  const baseY = height * 0.6;
  const flicker = Math.sin(time * 9) * 0.05 + Math.sin(time * 5.3) * 0.07;
  const lean = -pointerX * 26 + Math.sin(time * 2.1) * 6;

  const glow = color.createRadialGradient(x, baseY - 46, 10, x, baseY - 46, 150);
  glow.addColorStop(0, tone(0.55 + flicker));
  glow.addColorStop(1, tone(0));
  color.fillStyle = glow;
  color.fillRect(0, 0, width, height);

  const flameHeight = 104 * (1 + flicker);
  color.fillStyle = tone(1);
  color.beginPath();
  color.moveTo(x - 20, baseY - 24);
  color.quadraticCurveTo(x - 32, baseY - 60, x + lean, baseY - flameHeight);
  color.quadraticCurveTo(x + 32, baseY - 60, x + 20, baseY - 24);
  color.quadraticCurveTo(x, baseY - 6, x - 20, baseY - 24);
  color.fill();

  ink.fillStyle = tone(0.62);
  ink.fillRect(x - 27, baseY + 4, 54, height);
  ink.fillStyle = tone(0.95);
  ink.fillRect(x - 27, baseY + 4, 15, height);
  ink.fillRect(x - 2, baseY - 24, 4, 30);
}

/** A handbell, and the sound going out on both sides. */
function drawBell(stage: Stage): void {
  const { ink, color, width, height, time, pointerX } = stage;
  const x = width / 2;
  const turn = Math.sin(time * 6.5) * 0.3 + pointerX * 0.1;

  fillGround(stage, 0.07);
  ink.lineWidth = 9;

  for (let ring = 0; ring < 8; ring += 1) {
    const radius = 90 + ((ring * 46 + time * 60) % 368);
    ink.strokeStyle = tone(0.8 * (1 - (radius - 90) / 400));

    for (const side of [0, Math.PI]) {
      ink.beginPath();
      ink.arc(x, height / 2, radius, side - 0.55, side + 0.55);
      ink.stroke();
    }
  }

  const drawBody = (context: CanvasRenderingContext2D) => {
    context.beginPath();
    context.moveTo(-24, -20);
    context.quadraticCurveTo(-30, 44, -62, 66);
    context.lineTo(62, 66);
    context.quadraticCurveTo(30, 44, 24, -20);
    context.quadraticCurveTo(0, -38, -24, -20);
    context.fill();
  };
  const bell = { x, y: height * 0.46, turn };

  withShadow(ink, () =>
    place(ink, bell, () => {
      ink.fillStyle = tone(0.95);
      fillCircle(ink, { x: Math.sin(time * 6.5 + 1) * 24, y: 76, radius: 14 });
      ink.fillRect(-9, -96, 18, 70);
      drawBody(ink);
    }),
  );
  clearInk(ink, () => place(ink, bell, () => drawBody(ink)));
  color.fillStyle = tone(1);
  place(color, bell, () => drawBody(color));
  place(ink, bell, () => {
    ink.fillStyle = tone(0.4);
    ink.fillRect(-50, 50, 100, 16);
    ink.fillRect(6, -18, 14, 70);
  });
}

export const SCENES: Record<SceneName, HalftoneScene> = {
  contract: { width: 1280, height: 660, draw: drawContract },
  audit: { width: 640, height: 260, draw: drawAudit },
  finding: { width: 640, height: 260, draw: drawFinding },
  stamp: { width: 640, height: 260, draw: drawStamp },
  clock: { width: 640, height: 260, draw: drawClock },
  pencil: { width: 640, height: 260, draw: drawPencil },
  candle: { width: 320, height: 260, draw: drawCandle },
  bell: { width: 900, height: 260, draw: drawBell },
};
