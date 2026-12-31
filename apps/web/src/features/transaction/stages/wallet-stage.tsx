import type { ReactNode } from 'react';
import { Button } from '@/components/button';
import { Spinner } from '@/components/spinner';

interface WalletStageProps {
  children: ReactNode;
  onCancel: () => void;
}

export function WalletStage({ children, onCancel }: WalletStageProps) {
  return (
    <>
      <p className="mb-6">{children}</p>
      <p className="agate mb-6 flex items-center gap-3 font-bold">
        <Spinner />
        Waiting for your wallet…
      </p>
      <Button variant="secondary" className="w-full" onClick={onCancel}>
        Cancel
      </Button>
    </>
  );
}
