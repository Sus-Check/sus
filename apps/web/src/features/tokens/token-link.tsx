import { shortenHex, type Address } from '@sus/core';
import Link from 'next/link';

interface TokenLinkProps {
  address: Address;
  name?: string;
}

export function TokenLink({ address, name }: TokenLinkProps) {
  return (
    <Link href={`/token/${address}`} className="group block">
      <span className="headline block text-2xl group-hover:underline">
        {name ?? 'Unnamed token'}
      </span>
      <span className="block font-mono whitespace-nowrap opacity-75">
        {shortenHex(address)}
      </span>
    </Link>
  );
}
