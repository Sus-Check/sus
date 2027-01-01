'use client';

import type { ReactNode } from 'react';
import { Button } from '@/components/button';
import { useSession } from '@/features/session/use-session';
import { useWalletActions } from './wallet-provider';

function SubmitButton({ children }: { children: ReactNode }) {
  const { wallet } = useSession();
  const { openWallet, switchNetwork } = useWalletActions();

  if (!wallet) {
    return <Button onClick={openWallet}>Connect wallet to continue</Button>;
  }

  if (!wallet.isCorrectNetwork) {
    return <Button onClick={switchNetwork}>Switch network to continue</Button>;
  }

  return <Button type="submit">{children}</Button>;
}

/** Submits a paid form once a wallet is connected to the right network. */
export function WalletSubmitButton({ children }: { children: ReactNode }) {
  return (
    <div data-print="text">
      <SubmitButton>{children}</SubmitButton>
    </div>
  );
}
