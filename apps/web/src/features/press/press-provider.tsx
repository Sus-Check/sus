'use client';

import { usePathname } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { isMotionOn } from '@/features/motion/settings';
import { getPageForPath, type SitePage } from '@/features/layout/pages';
import { getPageLinkTarget } from './page-link';
import { preparePress, runOpening, runPageChange } from './press-run';
import type { PressScene } from './press-scene';
import { SEEN_KEY } from './press-script';

interface PressState {
  runPress: () => void;
  openPressView: () => void;
  closePressView: () => void;
  /** The page in front in the press view. Empty while the view is closed. */
  frontPage: SitePage | null;
  setFrontPage: (page: SitePage) => void;
}

const PressContext = createContext<PressState | null>(null);

const FADE_TIME = 200;

export function PressProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const holderRef = useRef<HTMLDivElement>(null);
  const isRunning = useRef(false);
  const announceArrival = useRef<() => void>(undefined);
  const [frontPage, setFrontPage] = useState<SitePage | null>(null);

  const run = useCallback(
    async (action: (canvas: HTMLCanvasElement) => Promise<PressScene | null>) => {
      const holder = holderRef.current;

      if (!holder || isRunning.current) {
        return;
      }

      isRunning.current = true;
      const canvas = document.createElement('canvas');
      canvas.className = 'size-full';
      holder.replaceChildren(canvas);
      holder.style.opacity = '1';
      holder.hidden = false;

      let scene: PressScene | null = null;

      try {
        scene = await action(canvas);
      } catch {
        // The press is decoration. Without WebGL the page simply appears.
      }

      liftCover();
      holder.style.opacity = '0';
      window.setTimeout(() => {
        holder.hidden = true;
        scene?.dispose();
        isRunning.current = false;
      }, FADE_TIME);
    },
    [],
  );

  const runPress = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    void run((canvas) => runOpening(canvas, liftCover));
  }, [run]);

  useEffect(() => {
    if (document.documentElement.dataset.press === 'waiting') {
      window.sessionStorage.setItem(SEEN_KEY, 'true');
      runPress();
    } else {
      window.setTimeout(preparePress, 1500);
    }
  }, [runPress]);

  useEffect(() => {
    function changePage(event: MouseEvent) {
      if (!isMotionOn() || !getPageLinkTarget(event)) {
        return;
      }

      const arrival = new Promise<void>((resolve) => {
        announceArrival.current = resolve;
      });
      void run((canvas) => runPageChange(canvas, arrival));
    }

    document.addEventListener('click', changePage, { capture: true });
    return () => document.removeEventListener('click', changePage, { capture: true });
  }, [run]);

  useEffect(() => {
    // Two frames give the router time to scroll the new page into place.
    requestAnimationFrame(() => requestAnimationFrame(() => announceArrival.current?.()));
  }, [pathname]);

  const state = useMemo(
    () => ({
      runPress,
      openPressView: () => setFrontPage(getPageForPath(window.location.pathname)),
      closePressView: () => setFrontPage(null),
      frontPage,
      setFrontPage,
    }),
    [runPress, frontPage],
  );

  return (
    <PressContext value={state}>
      {children}
      <div
        ref={holderRef}
        aria-hidden
        hidden
        className="no-print pointer-events-none fixed inset-0 z-20 transition-opacity duration-200"
      />
    </PressContext>
  );
}

function liftCover(): void {
  delete document.documentElement.dataset.press;
}

export function usePress(): PressState {
  const state = useContext(PressContext);

  if (!state) {
    throw new Error('usePress must be used inside PressProvider.');
  }

  return state;
}
