import {
  getAddressUrl,
  getTransactionUrl,
  shortenHex,
  type Address,
  type TransactionHash,
} from '@sus/core';
import { ExternalLink } from 'lucide-react';
import type { ReactNode } from 'react';
import { network } from '@/data/network';

interface OutboundLinkProps {
  href: string;
  label: string;
  children: ReactNode;
}

function OutboundLink({ href, label, children }: OutboundLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="inline-flex min-h-6 items-center gap-1.5 whitespace-nowrap text-link underline underline-offset-2"
    >
      {children}
      <ExternalLink aria-hidden className="size-3.5" />
    </a>
  );
}

export function TransactionLink({ hash }: { hash: TransactionHash }) {
  return (
    <OutboundLink
      href={getTransactionUrl(network, hash)}
      label={`View transaction ${shortenHex(hash)} on explorer`}
    >
      <span className="font-mono text-[0.8125rem]">{shortenHex(hash)}</span>
    </OutboundLink>
  );
}

export function AddressLink({ address }: { address: Address }) {
  return (
    <OutboundLink
      href={getAddressUrl(network, address)}
      label={`View address ${shortenHex(address)} on explorer`}
    >
      <span className="font-mono text-[0.8125rem]">{shortenHex(address)}</span>
    </OutboundLink>
  );
}
