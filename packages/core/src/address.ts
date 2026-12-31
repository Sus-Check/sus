export type Address = `0x${string}`;
export type TransactionHash = `0x${string}`;

const ADDRESS_PATTERN = /^0x[0-9a-fA-F]{40}$/;
const VISIBLE_START = 6;
const VISIBLE_END = 4;

/** Returns a lowercase address, or null when the input is not a valid address. */
export function parseAddress(input: string): Address | null {
  const value = input.trim();

  if (!ADDRESS_PATTERN.test(value)) {
    return null;
  }

  return value.toLowerCase() as Address;
}

export function shortenHex(value: string): string {
  return `${value.slice(0, VISIBLE_START)}…${value.slice(-VISIBLE_END)}`;
}
