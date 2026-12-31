'use client';

import { useEffect, useRef, type PointerEvent, type RefObject } from 'react';
import { clamp } from '@/features/motion/easing';
import { PressViewer } from './press-viewer';

interface PressStageProps {
  viewerRef: RefObject<PressViewer | null>;
  startIndex: number;
  onPageChange: (index: number) => void;
  onTap: () => void;
}

const TAP_DISTANCE = 6;
const LONGEST_WHEEL_STEP = 120;

/** The running paper. It moves with a drag or the wheel, and a tap opens the page. */
export function PressStage({
  viewerRef,
  startIndex,
  onPageChange,
  onTap,
}: PressStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef({ lastY: 0, distance: 0 });
  const firstIndex = useRef(startIndex);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const viewer = new PressViewer({
      canvas,
      size: { width: canvas.clientWidth, height: canvas.clientHeight },
      startIndex: firstIndex.current,
      onPageChange,
    });
    viewerRef.current = viewer;

    return () => viewer.dispose();
  }, [viewerRef, onPageChange]);

  function startDrag(event: PointerEvent) {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { lastY: event.clientY, distance: 0 };
  }

  function drag(event: PointerEvent) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
      return;
    }

    const moved = event.clientY - dragRef.current.lastY;
    dragRef.current.lastY = event.clientY;
    dragRef.current.distance += Math.abs(moved);
    viewerRef.current?.push(-moved);
  }

  function endDrag() {
    if (dragRef.current.distance < TAP_DISTANCE) {
      onTap();
    } else {
      viewerRef.current?.settle();
    }
  }

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={startDrag}
      onPointerMove={drag}
      onPointerUp={endDrag}
      onPointerCancel={() => viewerRef.current?.settle()}
      onWheel={(event) =>
        viewerRef.current?.pushThenSettle(
          clamp(event.deltaY, -LONGEST_WHEEL_STEP, LONGEST_WHEEL_STEP),
        )
      }
      className="size-full min-h-0 cursor-grab touch-none active:cursor-grabbing"
    />
  );
}
