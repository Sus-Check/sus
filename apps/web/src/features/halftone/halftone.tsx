'use client';

import { useEffect, useRef } from 'react';
import { classNames } from '@/components/class-names';
import type { InkColor } from '@/components/tone';
import { useEdition, useMotion } from '@/features/motion/use-setting';
import { HalftonePlayer } from './halftone-player';
import { SCENES, type SceneName } from './scenes';

interface HalftoneProps {
  scene: SceneName;
  color: InkColor;
  /** Prints light dots, for a picture on an ink background. */
  isReversed?: boolean;
  /** Describes the picture. Leave it out when nearby text says the same. */
  alt?: string;
  className?: string;
}

/** Reads a color token as the numbers that WebGL needs. */
function readInk(element: Element, name: string): [number, number, number] {
  const value = getComputedStyle(element).getPropertyValue(name).trim();
  const number = parseInt(value.slice(1), 16);

  return [(number >> 16) / 255, ((number >> 8) & 255) / 255, (number & 255) / 255];
}

/** A picture in moving dots, printed from an ink plate and a color plate. */
export function Halftone({
  scene,
  color,
  isReversed = false,
  alt,
  className,
}: HalftoneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const edition = useEdition();
  const motion = useMotion();

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const inks = {
      ink: readInk(canvas, isReversed ? '--paper' : '--ink'),
      color: readInk(canvas, `--${color}`),
    };
    let player: HalftonePlayer | undefined;

    const resizing = new ResizeObserver(() => {
      player?.dispose();
      player = canvas.clientWidth
        ? new HalftonePlayer({ canvas, scene: SCENES[scene], inks })
        : undefined;
    });
    resizing.observe(canvas);

    return () => {
      resizing.disconnect();
      player?.dispose();
    };
  }, [scene, color, isReversed, edition, motion]);

  const accessibility = alt
    ? { role: 'img', 'aria-label': alt }
    : { 'aria-hidden': true };

  return (
    <canvas
      ref={canvasRef}
      {...accessibility}
      data-picture="waiting"
      className={classNames('block w-full border border-ink', className)}
    />
  );
}
