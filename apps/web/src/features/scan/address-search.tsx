'use client';

import { AddressField } from '@/components/address-field';
import { Button } from '@/components/button';
import { useAddressSearch } from './use-address-search';

interface AddressSearchProps {
  /** Runs when the address is valid and its page opens. */
  onOpen?: () => void;
}

export function AddressSearch({ onOpen }: AddressSearchProps) {
  const { error, clearError, openAddress } = useAddressSearch(onOpen);

  return (
    <form
      noValidate
      data-check
      onSubmit={openAddress}
      className="flex flex-col gap-3 sm:flex-row"
    >
      <div className="grow">
        <AddressField name="address" data-autofocus error={error} onChange={clearError} />
      </div>
      <Button type="submit" className="sm:mt-5.75 sm:h-11.5">
        Check contract
      </Button>
    </form>
  );
}
