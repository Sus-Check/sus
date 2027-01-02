import { connectorsForWallets } from '@rainbow-me/rainbowkit';
import {
  coinbaseWallet,
  injectedWallet,
  metaMaskWallet,
  rabbyWallet,
  walletConnectWallet,
} from '@rainbow-me/rainbowkit/wallets';
import { defineChain } from 'viem';
import { createConfig, http } from 'wagmi';
import { network } from '@/data/network';

/** Active Robinhood Chain network derived from NEXT_PUBLIC_NETWORK. */
export const robinhoodChain = defineChain({
  id: network.chainId,
  name: network.name,
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: {
    default: { http: [network.rpcUrl] },
  },
  blockExplorers: {
    default: { name: 'Explorer', url: network.explorerUrl },
  },
  testnet: network.id === 'testnet',
});

/** Builds the wagmi + RainbowKit configuration, enabling WalletConnect when configured. */
export function createWagmiConfig() {
  const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID?.trim();

  const wallets = projectId
    ? [injectedWallet, metaMaskWallet, rabbyWallet, coinbaseWallet, walletConnectWallet]
    : [injectedWallet, metaMaskWallet, rabbyWallet, coinbaseWallet];

  const connectors = connectorsForWallets([{ groupName: 'Wallets', wallets }], {
    appName: 'SUS Check',
    projectId: projectId || 'sus-check-local',
  });

  return createConfig({
    chains: [robinhoodChain],
    connectors,
    transports: {
      [robinhoodChain.id]: http(network.rpcUrl),
    },
    ssr: true,
  });
}
