export type CheckId =
  | 'source-verified'
  | 'owner-privileges'
  | 'ownership'
  | 'proxy'
  | 'honeypot'
  | 'tax'
  | 'liquidity'
  | 'holders'
  | 'bytecode'
  | 'vulnerabilities';

export type AuditDepth = 'quick' | 'deep';

export interface Check {
  id: CheckId;
  name: string;
  description: string;
  depth: AuditDepth;
}

export const CHECKS: readonly Check[] = [
  {
    id: 'source-verified',
    name: 'Verified source',
    description: 'Whether the source code is verified on the explorer.',
    depth: 'quick',
  },
  {
    id: 'owner-privileges',
    name: 'Owner privileges',
    description: 'Active mint, pause, blacklist, fee, and transaction limit functions.',
    depth: 'quick',
  },
  {
    id: 'ownership',
    name: 'Ownership',
    description: 'Whether the owner is renounced, a multisig, or a single wallet.',
    depth: 'quick',
  },
  {
    id: 'proxy',
    name: 'Upgradeable proxy',
    description: 'Whether the code can be replaced, and who can replace it.',
    depth: 'quick',
  },
  {
    id: 'honeypot',
    name: 'Honeypot simulation',
    description: 'A simulated buy and sell that looks for blocked or restricted sells.',
    depth: 'quick',
  },
  {
    id: 'tax',
    name: 'Buy and sell tax',
    description: 'The current tax, and whether the owner can change it.',
    depth: 'quick',
  },
  {
    id: 'liquidity',
    name: 'Liquidity',
    description: 'Whether the liquidity is locked or burned, and where the pool is.',
    depth: 'quick',
  },
  {
    id: 'holders',
    name: 'Holder concentration',
    description: 'The share held by the top 10 holders, developer, and linked wallets.',
    depth: 'quick',
  },
  {
    id: 'bytecode',
    name: 'Bytecode similarity',
    description: 'Similarity to contracts already known as scams.',
    depth: 'quick',
  },
  {
    id: 'vulnerabilities',
    name: 'Vulnerability patterns',
    description: 'Reentrancy, unchecked calls, and weak access control.',
    depth: 'deep',
  },
];

export function getCheck(id: CheckId): Check {
  const check = CHECKS.find((item) => item.id === id);

  if (!check) {
    throw new Error(`Unknown check "${id}".`);
  }

  return check;
}
