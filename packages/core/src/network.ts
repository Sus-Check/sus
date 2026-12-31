import type { Address, TransactionHash } from './address.ts';

export type NetworkId = 'testnet' | 'mainnet';

export interface Network {
  id: NetworkId;
  name: string;
  chainId: number;
  rpcUrl: string;
  explorerUrl: string;
}

const NETWORKS: Record<NetworkId, Network> = {
  testnet: {
    id: 'testnet',
    name: 'Robinhood Chain Testnet',
    chainId: 46630,
    rpcUrl: 'https://rpc.testnet.chain.robinhood.com',
    explorerUrl: 'https://explorer.testnet.chain.robinhood.com',
  },
  mainnet: {
    id: 'mainnet',
    name: 'Robinhood Chain',
    chainId: 4663,
    rpcUrl: 'https://rpc.mainnet.chain.robinhood.com',
    explorerUrl: 'https://robinhoodchain.blockscout.com',
  },
};

/** Reads a network name from the environment and fails early when it is wrong. */
export function getNetwork(value: string | undefined): Network {
  if (value === 'testnet' || value === 'mainnet') {
    return NETWORKS[value];
  }

  throw new Error(`Network must be "testnet" or "mainnet", received "${value}".`);
}

export function getTransactionUrl(network: Network, hash: TransactionHash): string {
  return `${network.explorerUrl}/tx/${hash}`;
}

export function getAddressUrl(network: Network, address: Address): string {
  return `${network.explorerUrl}/address/${address}`;
}
