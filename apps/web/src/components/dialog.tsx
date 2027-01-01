'use client';

import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';

interface DialogProps {
  title: string;
  /** Short text in the bar above the title. */
  label: string;
  onClose: () => void;
  children: ReactNode;
}

/** Mount it to open it. The native element handles focus and the Escape key. */
export function Dialog({ title, label, onClose, children }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    dialog?.querySelector<HTMLElement>('[data-autofocus]')?.focus();

    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md overscroll-contain border-2 border-ink bg-paper text-ink backdrop:bg-black/60"
    >
      <div className="flex items-center justify-between bg-ink pl-4 text-paper">
        <p className="label">{label}</p>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="grid size-11 place-items-center -outline-offset-4"
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>
      <div className="p-4 sm:p-6">
        <h2 id={titleId} className="headline mb-4 text-4xl">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}
