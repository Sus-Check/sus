'use client';

import { lightTheme, RainbowKitProvider, useConnectModal } from '@rainbow-me/rainbowkit';
import '@rainbow-me/rainbowkit/styles.css';
import { parseAddress } from '@sus/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAccount, useDisconnect, useSwitchChain, WagmiProvider } from 'wagmi';
import { network } from '@/data/network';
import { sessionStore } from '@/data/session-store';
import { useSession } from '@/features/session/use-session';
import { AccountDialog } from './account-dialog';
import { createWagmiConfig } from './wagmi-config';

interface WalletContextValue {
  openWallet: () => void;
  switchNetwork: () => void;
  disconnectWallet: () => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

const SUS_RAINBOW_THEME = lightTheme({
  accentColor: '#1a1816',
  accentColorForeground: '#eeeae3',
  borderRadius: 'none',
  fontStack: 'system',
});

function WalletBridge({ children }: { children: ReactNode }) {
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const { address, chainId, connector, isConnected } = useAccount();
  const { openConnectModal } = useConnectModal();
  const { switchChain } = useSwitchChain();
  const { disconnect } = useDisconnect();
  const { wallet } = useSession();

  useEffect(() => {
    const parsedAddress = address ? parseAddress(address) : null;

    if (isConnected && parsedAddress) {
      sessionStore.update(() => ({
        wallet: {
          name: connector?.name ?? 'Wallet',
          address: parsedAddress,
          isCorrectNetwork: chainId === network.chainId,
        },
      }));
      return;
    }

    if (!isConnected && sessionStore.getState().wallet !== null) {
      sessionStore.update(() => ({ wallet: null }));
    }
  }, [address, chainId, connector?.name, isConnected]);

  const openWallet = useCallback(() => {
    if (isConnected && address) {
      setIsAccountOpen(true);
      return;
    }
    openConnectModal?.();
  }, [address, isConnected, openConnectModal]);

  const handleSwitchNetwork = useCallback(() => {
    switchChain({ chainId: network.chainId });
  }, [switchChain]);

  const handleDisconnect = useCallback(() => {
    disconnect();
    sessionStore.update(() => ({ wallet: null }));
    setIsAccountOpen(false);
  }, [disconnect]);

  const value = useMemo(
    () => ({
      openWallet,
      switchNetwork: handleSwitchNetwork,
      disconnectWallet: handleDisconnect,
    }),
    [openWallet, handleSwitchNetwork, handleDisconnect],
  );

  return (
    <WalletContext value={value}>
      {children}
      {isAccountOpen && wallet && (
        <AccountDialog wallet={wallet} onClose={() => setIsAccountOpen(false)} />
      )}
    </WalletContext>
  );
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  const [wagmiConfig] = useState(() => createWagmiConfig());

  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider theme={SUS_RAINBOW_THEME}>
          <WalletBridge>{children}</WalletBridge>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

export function useWalletActions(): WalletContextValue {
  const value = use(WalletContext);

  if (!value) {
    throw new Error('useWalletActions must be used inside WalletProvider.');
  }

  return value;
}
