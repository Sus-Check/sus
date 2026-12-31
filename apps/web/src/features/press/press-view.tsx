'use client';

import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useLayoutEffect, useRef, useState } from 'react';
import { classNames } from '@/components/class-names';
import { getPageForPath, SITE_PAGES } from '@/features/layout/pages';
import { PressStage } from './press-stage';
import type { PressViewer } from './press-viewer';
import { useWindowSize } from './use-window-size';

interface PressViewProps {
  onClose: () => void;
}

const CONTROL_STYLE =
  'agate inline-flex min-h-11 min-w-11 items-center justify-center gap-2 border px-4 font-bold transition-colors -outline-offset-4';
const DARK_CONTROL_STYLE = 'border-white/70 text-white hover:bg-white/20';

/** Every page of the site on the press. Drag to run it, tap to read. */
export function PressView({ onClose }: PressViewProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const viewerRef = useRef<PressViewer>(null);
  const { width, height } = useWindowSize();
  const [pageIndex, setPageIndex] = useState(() =>
    SITE_PAGES.indexOf(getPageForPath(window.location.pathname)),
  );
  const page = SITE_PAGES[pageIndex];

  // The stage measures its canvas in an effect, so the dialog has to be open before it.
  useLayoutEffect(() => dialogRef.current?.showModal(), []);

  function readPage() {
    onClose();
    router.push(page?.href ?? '/');
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Press view"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      data-lenis-prevent
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-press text-white"
    >
      <div className="grid h-full grid-rows-[auto_minmax(0,1fr)_auto]">
        <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-8">
          <div>
            <h2 className="label">Press view</h2>
            <p className="agate mt-1">Drag to run the press. Tap to read the page.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={classNames(CONTROL_STYLE, DARK_CONTROL_STYLE)}
          >
            Close
            <X aria-hidden className="size-4" />
          </button>
        </div>
        <PressStage
          key={`${width} ${height}`}
          viewerRef={viewerRef}
          startIndex={pageIndex}
          onPageChange={setPageIndex}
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
            Read {page?.tag.toLowerCase()} · {page?.title}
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
