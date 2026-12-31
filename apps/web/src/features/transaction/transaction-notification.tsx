import { Button } from '@/components/button';
import { Spinner } from '@/components/spinner';
import type { ActiveTransaction } from './transaction-types';

interface TransactionNotificationProps {
  transaction: ActiveTransaction;
  onOpen: () => void;
  onDismiss: () => void;
}

/** Keeps a payment visible after its dialog is closed. */
export function TransactionNotification({
  transaction,
  onOpen,
  onDismiss,
}: TransactionNotificationProps) {
  const isPending = transaction.stage === 'pending';
  const result = transaction.stage === 'success' ? 'Payment confirmed' : 'Payment failed';

  return (
    <div
      role="status"
      className="agate fixed right-4 bottom-16 left-4 z-30 flex items-center gap-4 border-2 border-ink bg-paper p-3 sm:left-auto"
    >
      {isPending && <Spinner />}
      <p className="grow font-bold">{isPending ? 'Payment pending' : result}</p>
      <Button variant="secondary" onClick={onOpen}>
        View
      </Button>
      {!isPending && (
        <Button variant="secondary" onClick={onDismiss}>
          Dismiss
        </Button>
      )}
    </div>
  );
}
