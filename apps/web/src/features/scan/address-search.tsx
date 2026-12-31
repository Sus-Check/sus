'use client';

import { parseAddress, type Address } from '@sus/core';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ADDRESS_ERROR, AddressField } from '@/components/address-field';
import { Button } from '@/components/button';
import { useSession } from '@/features/session/use-session';

interface AddressSearchProps {
  publishedAddresses: Address[];
}

export function AddressSearch({ publishedAddresses }: AddressSearchProps) {
  const router = useRouter();
  const { scannedAddresses } = useSession();
  const [error, setError] = useState<string>();

  function openAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = new FormData(event.currentTarget).get('address');
    const address = parseAddress(String(input));

    if (!address) {
      setError(ADDRESS_ERROR);
      return;
    }

    const hasReport = [...publishedAddresses, ...scannedAddresses].includes(address);
    router.push(hasReport ? `/token/${address}` : `/scan/${address}`);
  }

  return (
    <form noValidate onSubmit={openAddress} className="flex flex-col gap-3 sm:flex-row">
      <div className="grow">
        <AddressField name="address" error={error} onChange={() => setError(undefined)} />
      </div>
      <Button type="submit" className="sm:mt-5.75 sm:h-11.5">
        Check contract
      </Button>
    </form>
  );
}
