import { Button } from '@/components/button';
import type { ActiveTransaction } from '../transaction-types';
import { ExplorerButton } from './explorer-button';

interface FailedStageProps {
  transaction: ActiveTransaction;
  onRetry: () => void;
}

export function FailedStage({ transaction, onRetry }: FailedStageProps) {
  const message = transaction.hash
    ? 'The network rejected the payment, so no $SUS left your wallet. You still paid the network fee.'
    : 'You did not confirm the request in your wallet, so nothing was charged.';

  return (
    <>
      <p className="mb-6">{message}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {transaction.hash && <ExplorerButton hash={transaction.hash} />}
        <Button onClick={onRetry}>Try again</Button>
      </div>
    </>
  );
}
