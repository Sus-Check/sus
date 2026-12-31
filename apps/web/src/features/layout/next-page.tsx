'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { onScroll } from '@/features/motion/scroll-signal';
import { useMotion } from '@/features/motion/use-setting';
import { PageHead } from './page-head';
import { NextPagePreview } from './next-page-preview';
import type { SitePage } from './pages';
import { useStripCurl } from './use-strip-curl';

const REST_TIME = 300;

/** True once the reader has typed on this page, so it should not run on by itself. */
function useHasInput(): boolean {
  const [hasInput, setHasInput] = useState(false);

  useEffect(() => {
    const noteInput = () => setHasInput(true);
    document.addEventListener('input', noteInput, { once: true });
    return () => document.removeEventListener('input', noteInput);
  }, []);

  return hasInput;
}

/**
 * The top of the next page, printed on the same strip of paper. A reader who scrolls
 * until it fills the screen is on that page.
 */
export function NextPage({ page }: { page: SitePage }) {
  const router = useRouter();
  const hasInput = useHasInput();
  const isOn = useMotion() === 'on' && !hasInput;
  const ref = useRef<HTMLDivElement>(null);
  const curlRef = useRef<HTMLCanvasElement>(null);

  useStripCurl({ stripRef: ref, canvasRef: curlRef, isOn });

  useEffect(() => {
    if (!isOn) {
      return;
    }

    let lastHand = performance.now();
    let isScrolledByHand = false;
    let hasOpened = false;
    /** Waits for a rest first, so one long swipe cannot run through several pages. */
    function noteHand() {
      const now = performance.now();
      isScrolledByHand ||= now - lastHand > REST_TIME;
      lastHand = now;
    }

    window.addEventListener('wheel', noteHand, { passive: true });
    window.addEventListener('touchmove', noteHand, { passive: true });
    router.prefetch(page.href);

    const stopWatching = onScroll(() => {
      const top = ref.current?.getBoundingClientRect().top ?? Infinity;

      if (top <= 1 && isScrolledByHand && !hasOpened) {
        hasOpened = true;
        router.push(page.href);
      }
    });

    return () => {
      stopWatching();
      window.removeEventListener('wheel', noteHand);
      window.removeEventListener('touchmove', noteHand);
    };
  }, [isOn, page.href, router]);

  if (!isOn) {
    return null;
  }

  return (
    <div aria-hidden inert className="no-print">
      <div ref={ref} className="h-dvh overflow-hidden bg-paper">
        <PageHead page={page} hasFolio />
        <div className="px-4 md:px-8 lg:px-12">
          <NextPagePreview page={page} />
        </div>
      </div>
      <canvas
        ref={curlRef}
        hidden
        className="pointer-events-none fixed inset-x-0 bottom-12 z-[5] w-full"
      />
    </div>
  );
}
