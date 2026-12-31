import { getTransactionUrl, type TransactionHash } from '@sus/core';
import { ExternalLink } from 'lucide-react';
import { ButtonLink } from '@/components/button';
import { network } from '@/data/network';

export function ExplorerButton({ hash }: { hash: TransactionHash }) {
  return (
    <ButtonLink href={getTransactionUrl(network, hash)} variant="secondary" isExternal>
      View on explorer
      <ExternalLink aria-hidden className="size-4" />
    </ButtonLink>
  );
}
