'use client';

import { parseAddress, type Address } from '@sus/core';
import { useState } from 'react';
import { ADDRESS_ERROR } from '@/components/address-field';

/** Form state for a contract address, with an error after an invalid submit. */
export function useAddressInput(initialValue: string) {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<string>();

  function validate(): Address | null {
    const address = parseAddress(value);
    setError(address ? undefined : ADDRESS_ERROR);
    return address;
  }

  function change(nextValue: string) {
    setValue(nextValue);
    setError(undefined);
  }

  return { value, error, change, validate };
}
