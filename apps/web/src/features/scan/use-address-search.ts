'use client';

import { parseAddress } from '@sus/core';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ADDRESS_ERROR } from '@/components/address-field';
import { useSession } from '@/features/session/use-session';
import { useCheck } from './check-context';

/** Opens the report of an address, or its first scan. The form needs an `address` field. */
export function useAddressSearch(onOpen?: () => void) {
  const router = useRouter();
  const { publishedAddresses } = useCheck();
  const { scannedAddresses } = useSession();
  const [error, setError] = useState<string>();

  function openAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const address = parseAddress(String(new FormData(form).get('address')));

    if (!address) {
      setError(ADDRESS_ERROR);
      return;
    }

    const hasReport = [...publishedAddresses, ...scannedAddresses].includes(address);
    router.push(hasReport ? `/token/${address}` : `/scan/${address}`);
    form.reset();
    onOpen?.();
  }

  return { error, clearError: () => setError(undefined), openAddress };
}
