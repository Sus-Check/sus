import type { Address, Evidence } from '@sus/core';
import { AddressLink, TransactionLink } from '@/components/explorer-link';

interface EvidenceViewProps {
  address: Address;
  evidence: Evidence;
}

export function EvidenceView({ address, evidence }: EvidenceViewProps) {
  if (evidence.kind === 'code') {
    return (
      <figure className="min-w-0">
        <pre tabIndex={0} className="agate overflow-x-auto bg-shade p-3">
          <code className="font-mono">
            <span className="mr-4 text-soft select-none">{evidence.line}</span>
            {evidence.snippet}
          </code>
        </pre>
        <figcaption className="agate mt-1.5 flex flex-wrap items-center gap-x-4 text-soft">
          {evidence.file}, line {evidence.line}
          <AddressLink address={address} />
        </figcaption>
      </figure>
    );
  }

  return (
    <div>
      <p className="mb-1">{evidence.description}</p>
      {evidence.kind === 'transaction' ? (
        <TransactionLink hash={evidence.hash} />
      ) : (
        <AddressLink address={address} />
      )}
    </div>
  );
}
