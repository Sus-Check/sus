import type { Address } from '@sus/core';

export interface Wallet {
  name: string;
  address: Address;
  isCorrectNetwork: boolean;
}
