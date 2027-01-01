'use client';

import type { Address } from '@sus/core';
import { useMemo, useState, type ReactNode } from 'react';
import { Dialog } from '@/components/dialog';
import { AddressSearch } from './address-search';
import { CheckContext } from './check-context';

interface CheckProviderProps {
  publishedAddresses: Address[];
  children: ReactNode;
}

/** Lets the reader check a token from any page. */
export function CheckProvider({ publishedAddresses, children }: CheckProviderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const state = useMemo(
    () => ({ publishedAddresses, openCheck: () => setIsOpen(true) }),
    [publishedAddresses],
  );

  return (
    <CheckContext value={state}>
      {children}
      {isOpen && (
        <Dialog label="SUS Check" title="Check a token" onClose={() => setIsOpen(false)}>
          <AddressSearch onOpen={() => setIsOpen(false)} />
        </Dialog>
      )}
    </CheckContext>
  );
}
