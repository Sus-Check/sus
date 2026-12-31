import { shortenHex } from '@sus/core';
import { Button } from '@/components/button';
import { Spinner } from '@/components/spinner';
import { DetailList } from '@/components/detail-list';
import type { ActiveTransaction } from '../transaction-types';
import { ExplorerButton } from './explorer-button';

interface PendingStageProps {
  transaction: ActiveTransaction;
  onClose: () => void;
}

export function PendingStage({ transaction, onClose }: PendingStageProps) {
  const { hash } = transaction;

  return (
    <>
      <p className="mb-6">
        You can close this window. We will show the result when the network confirms it.
      </p>
      <p className="agate mb-6 flex items-center gap-3 font-bold">
        <Spinner />
        Waiting for confirmation…
      </p>
      {hash && (
        <div className="mb-6">
          <DetailList
            details={[
              {
                label: 'Transaction',
                value: <span className="font-mono">{shortenHex(hash)}</span>,
              },
            ]}
          />
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
        {hash && <ExplorerButton hash={hash} />}
      </div>
    </>
  );
}
