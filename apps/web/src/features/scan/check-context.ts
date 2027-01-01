'use client';

import type { Address } from '@sus/core';
import { createContext, useContext } from 'react';

interface CheckState {
  publishedAddresses: Address[];
  openCheck: () => void;
}

export const CheckContext = createContext<CheckState | null>(null);

export function useCheck(): CheckState {
  const state = useContext(CheckContext);

  if (!state) {
    throw new Error('useCheck must be used inside CheckProvider.');
  }

  return state;
}
