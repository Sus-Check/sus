'use client';

import { shortenHex } from '@sus/core';
import { TriangleAlert, Wallet } from 'lucide-react';
import { Button } from '@/components/button';
import { formatTokenAmount } from '@/components/format';
import { useSession } from '@/features/session/use-session';
import { useWalletActions } from './wallet-provider';

/** Connects a wallet, or shows the connected one. It is in the header of every page. */
export function WalletButton() {
  const { wallet, balance, tier } = useSession();
  const { openWallet } = useWalletActions();

  if (!wallet) {
    return (
      <Button onClick={openWallet}>
        <Wallet aria-hidden className="size-4" />
        Connect wallet
      </Button>
    );
  }

  if (!wallet.isCorrectNetwork) {
    return (
      <Button onClick={openWallet}>
        <TriangleAlert aria-hidden className="size-4" />
        Wrong network
      </Button>
    );
  }

  return (
    <Button variant="secondary" onClick={openWallet}>
      <Wallet aria-hidden className="size-4" />
      <span className="hidden font-normal sm:inline lg:hidden xl:inline">
        <b className="uppercase">{tier.name}</b> {formatTokenAmount(balance)}
      </span>
      <span className="font-mono font-normal">{shortenHex(wallet.address)}</span>
    </Button>
  );
}
