'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export const CONTENTS_PANEL_ID = 'contents-panel';

interface ContentsState {
  isOpen: boolean;
  toggle: () => void;
  close: () => void;
}

const ContentsContext = createContext<ContentsState | null>(null);

/** Shares the contents panel between the menu in the header and the bar at the foot. */
export function ContentsProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const state = useMemo(
    () => ({
      isOpen,
      toggle: () => setIsOpen((wasOpen) => !wasOpen),
      close: () => setIsOpen(false),
    }),
    [isOpen],
  );

  return <ContentsContext value={state}>{children}</ContentsContext>;
}

export function useContents(): ContentsState {
  const state = useContext(ContentsContext);

  if (!state) {
    throw new Error('useContents must be used inside ContentsProvider.');
  }

  return state;
}
