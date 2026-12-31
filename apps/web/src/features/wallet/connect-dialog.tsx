'use client';

import { useState } from 'react';
import { Button } from '@/components/button';
import { Dialog } from '@/components/dialog';
import { Spinner } from '@/components/spinner';
import { sessionStore } from '@/data/session-store';
import { requestWallet, walletOptions, type WalletOption } from '@/data/wallet';

interface ConnectDialogProps {
  onClose: () => void;
}

export function ConnectDialog({ onClose }: ConnectDialogProps) {
  const [pendingWallet, setPendingWallet] = useState<string | null>(null);
  const [isRejected, setIsRejected] = useState(false);

  async function connect(name: string) {
    setIsRejected(false);
    setPendingWallet(name);
    const wallet = await requestWallet(name);
    setPendingWallet(null);

    if (!wallet) {
      setIsRejected(true);
      return;
    }

    sessionStore.update(() => ({ wallet }));

    if (wallet.isCorrectNetwork) {
      onClose();
    }
  }

  return (
    <Dialog label="Wallet" title="Connect a wallet" onClose={onClose}>
      <p className="mb-5">
        You need a wallet only to pay for an audit or submit a finding. Reports are free
        to read.
      </p>
      <ul className="space-y-2">
        {walletOptions.map((option) => (
          <li key={option.name}>
            <WalletChoice
              option={option}
              isPending={pendingWallet === option.name}
              isDisabled={pendingWallet !== null}
              onConnect={() => connect(option.name)}
            />
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="agate mt-4">
        {pendingWallet && `Approve the connection in ${pendingWallet}.`}
        {isRejected && 'The connection was rejected. Choose a wallet to try again.'}
      </p>
    </Dialog>
  );
}

interface WalletChoiceProps {
  option: WalletOption;
  isPending: boolean;
  isDisabled: boolean;
  onConnect: () => void;
}

function WalletChoice({ option, isPending, isDisabled, onConnect }: WalletChoiceProps) {
  if (!option.isInstalled) {
    return (
      <p className="agate flex min-h-11 items-center justify-between px-4 text-soft">
        {option.name}
        <a
          href={option.installUrl}
          target="_blank"
          rel="noreferrer"
          className="text-link underline underline-offset-2"
        >
          Install {option.name}
        </a>
      </p>
    );
  }

  return (
    <Button
      variant="secondary"
      className="w-full justify-between!"
      disabled={isDisabled}
      onClick={onConnect}
    >
      {option.name}
      {isPending && <Spinner />}
    </Button>
  );
}
