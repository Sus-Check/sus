'use client';

import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { classNames } from '@/components/class-names';
import { useContents } from '@/features/layout/contents-provider';
import { SITE_PAGES, type SitePage } from '@/features/layout/pages';
import { usePress } from './press-provider';
import { PressStage } from './press-stage';
import type { PressViewer } from './press-viewer';
import { useWindowSize } from './use-window-size';

interface PressViewDialogProps {
  page: SitePage;
}

/** The parts of the document that rest behind the view. The bottom bar is not one. */
const COVERED_PARTS = '[data-sheet], a[href="#content"]';

const CONTROL_STYLE =
  'agate inline-flex min-h-11 min-w-11 items-center justify-center gap-2 border px-4 font-bold transition-colors -outline-offset-4';
const DARK_CONTROL_STYLE = 'border-white/70 text-white hover:bg-white/20';

/** Every page of the site on the press, above the bottom bar. */
export function PressView() {
  const { frontPage } = usePress();
  return frontPage && <PressViewDialog page={frontPage} />;
}

/** Keeps the page behind the view still and out of the tab order. */
function setCovered(isCovered: boolean): void {
  document.querySelectorAll<HTMLElement>(COVERED_PARTS).forEach((part) => {
    part.inert = isCovered;
  });
}

/** Drag to run the press, tap to read. Not modal, so that the bottom bar still works. */
function PressViewDialog({ page }: PressViewDialogProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const viewerRef = useRef<PressViewer>(null);
  const openerRef = useRef<Element>(null);
  const { width, height } = useWindowSize();
  const { closePressView, setFrontPage } = usePress();
  const contents = useContents();

  const showPage = useCallback(
    (index: number) => {
      const nextPage = SITE_PAGES[index];

      if (nextPage) {
        setFrontPage(nextPage);
      }
    },
    [setFrontPage],
  );

  // The stage measures its canvas in an effect, so the dialog has to be open before it.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    openerRef.current = document.activeElement;
    dialog?.show();
    setCovered(true);

    return () => {
      dialog?.close();
      setCovered(false);
    };
  }, []);

  // React puts the focus back while it removes the view, so this has to come later.
  useEffect(
    () => () => {
      if (openerRef.current instanceof HTMLElement) {
        openerRef.current.focus({ preventScroll: true });
      }
    },
    [],
  );

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) {
        return;
      }

      if (contents.isOpen) {
        contents.close();
      } else {
        closePressView();
      }
    }

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [contents, closePressView]);

  function readPage() {
    contents.close();
    closePressView();
    router.push(page.href);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Press view"
      data-press-view
      data-lenis-prevent
      className="fixed inset-x-0 top-0 bottom-12 z-[25] m-0 h-auto max-h-none w-full max-w-none overflow-hidden overscroll-none bg-press text-white"
    >
      <div className="grid h-full grid-rows-[auto_minmax(0,1fr)_auto]">
        <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-8">
          <div>
            <h2 className="label">Press view</h2>
            <p className="agate mt-1">Drag to run the press. Tap to read the page.</p>
          </div>
          <button
            type="button"
            onClick={closePressView}
            className={classNames(CONTROL_STYLE, DARK_CONTROL_STYLE)}
          >
            Close
            <X aria-hidden className="size-4" />
          </button>
        </div>
        <PressStage
          key={`${width} ${height}`}
          viewerRef={viewerRef}
          startIndex={SITE_PAGES.indexOf(page)}
          onPageChange={showPage}
          onTap={readPage}
        />
        <div className="flex justify-center gap-1.5 border-t border-white/25 px-4 py-3">
          <button
            type="button"
            aria-label="Previous page"
            onClick={() => viewerRef.current?.turn(-1)}
            className={classNames(CONTROL_STYLE, DARK_CONTROL_STYLE)}
          >
            <ArrowLeft aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            onClick={readPage}
            className={classNames(
              CONTROL_STYLE,
              'min-w-52 border-[#eeeae3] bg-[#eeeae3] text-[#2d2926] hover:bg-white',
            )}
          >
            Read {page.tag.toLowerCase()} · {page.title}
          </button>
          <button
            type="button"
            aria-label="Next page"
            onClick={() => viewerRef.current?.turn(1)}
            className={classNames(CONTROL_STYLE, DARK_CONTROL_STYLE)}
          >
            <ArrowRight aria-hidden className="size-4" />
          </button>
        </div>
      </div>
    </dialog>
  );
}
