import type { NetworkId, TransactionHash } from '@sus/core';

/**
 * Public transactions that exist on each network, so explorer links open.
 * They are unrelated to SUS Check.
 */
export const TRANSACTION_HASHES: Record<NetworkId, readonly TransactionHash[]> = {
  testnet: [
    '0x9d1ff07843d938e9e1001ba80ac560911a3234bda103eeb20f7b6cdc5e4393b9',
    '0x2132899781faaf6704ca90d605a8c4ad2f19fe6d547198a7d182ac3825be21d5',
    '0x45df3b0a31e0b13a41ee4edf9e2c8d360abbf43fb487ceeb8baec106fd5edd16',
    '0x1b38d0c86bad35ec0a9132fb010ee4ec84223d43423b3481ea065982d362e194',
    '0x849b9f13d1b59db7d0112e774fa3769f89ff7e6318483b4857382e118ed7cd16',
    '0xa292be169ab028eca4b4000b40766bcb83912af4050651f5df915c50081bdd0f',
    '0x6481efe1c94c9fa2d846001983f8bc2cff6c5c1446333447ebd396c9e919dc9b',
    '0x219c58ca7fd8e45b032469f4bf5d7e26d3d40c3e72c50258c9c64e61e063d29f',
  ],
  mainnet: [
    '0x894b469d72335a1e3b7669fcb6f5f71274fdc112873fb72206e87a540089be9d',
    '0xc7244a990bdf19e801138c138788a6e15aa09414a1c91751897abd47e0afea32',
    '0x25734b79d56db239ea6c23f517ecb776c3977d85d3cde10d71383be587dc0cf1',
    '0xd66e7dd28c3c630dbd86fc2be67d3252ca9d5ccced36454daffa4a6a5d2e1fb4',
    '0xdc0406b089c199f439f526af1fcf81284b9d2628bae2f388113f5f5a5766a626',
    '0xef42e016a71effa10d233b434fc1475c2a3c2356ee6eebf927ec77d2d4c6c4e2',
    '0x1e45f9479b26227c5f3e0177b9a57e6c77e7af314b8d8df69b04333c617fdfbc',
    '0xf3459b4f50030cbf2deb9de7d4a70190925d1b8e5fe69c990085dc9b259bdbff',
  ],
};
