import type { Address } from '@sus/core';
import { TIMING } from '@/mocks/timing';
import { CONNECTED_ADDRESS, WALLET_OPTIONS } from '@/mocks/wallet';
import { getScenario } from './scenario';
import { wait } from './wait';

export interface Wallet {
  name: string;
  address: Address;
  isCorrectNetwork: boolean;
}

export interface WalletOption {
  name: string;
  isInstalled: boolean;
  installUrl?: string;
}

export const walletOptions: readonly WalletOption[] = WALLET_OPTIONS;

/** Returns null when the user rejects the connection. */
export async function requestWallet(name: string): Promise<Wallet | null> {
  await wait(TIMING.walletConnection);
  const outcome = getScenario('wallet');

  if (outcome === 'rejected') {
    return null;
  }

  return {
    name,
    address: CONNECTED_ADDRESS,
    isCorrectNetwork: outcome !== 'wrong-network',
  };
}
