'use client';

import { createContext, use, useMemo, useState, type ReactNode } from 'react';
import { sessionStore } from '@/data/session-store';
import { useSession } from '@/features/session/use-session';
import { AccountDialog } from './account-dialog';
import { ConnectDialog } from './connect-dialog';

interface WalletContextValue {
  openWallet: () => void;
  switchNetwork: () => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

function switchNetwork() {
  sessionStore.update(({ wallet }) => ({
    wallet: wallet && { ...wallet, isCorrectNetwork: true },
  }));
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const { wallet } = useSession();
  const value = useMemo(() => ({ openWallet: () => setIsOpen(true), switchNetwork }), []);
  const close = () => setIsOpen(false);

  return (
    <WalletContext value={value}>
      {children}
      {isOpen && !wallet && <ConnectDialog onClose={close} />}
      {isOpen && wallet && <AccountDialog wallet={wallet} onClose={close} />}
    </WalletContext>
  );
}

export function useWalletActions(): WalletContextValue {
  const value = use(WalletContext);

  if (!value) {
    throw new Error('useWalletActions must be used inside WalletProvider.');
  }

  return value;
}
