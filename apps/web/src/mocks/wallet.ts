import type { Address } from '@sus/core';

export const CONNECTED_ADDRESS: Address = '0x376966eda564da489690827d8f4e2d69a8296690';
export const STARTING_BALANCE = 12_500;

export const WALLET_OPTIONS = [
  { name: 'Robinhood Wallet', isInstalled: true },
  { name: 'MetaMask', isInstalled: true },
  { name: 'Rabby', isInstalled: false, installUrl: 'https://rabby.io' },
] as const;
