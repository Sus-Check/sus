import type { Address, AuditDepth, Report } from '@sus/core';
import { CLAIMS } from './claims';
import { FINDINGS } from './findings';
import { sampleHash } from './sample-hash';

interface SampleReport {
  address: Address;
  name: string;
  symbol: string;
  scannedAt: string;
  depth?: AuditDepth;
  staleReason?: string;
  findings: (keyof typeof FINDINGS)[];
  claims: (keyof typeof CLAIMS)[];
}

/**
 * Edit this list to change the tokens in the UI.
 * Scores, labels, and verdicts are calculated from the findings and claims.
 */
const SAMPLE_REPORTS: SampleReport[] = [
  {
    address: '0x00e2ac260371fbaee19ba9409ef21cb282513526',
    name: 'Copper Wren',
    symbol: 'WREN',
    scannedAt: '2026-12-31T09:42:00Z',
    findings: [
      'sellBlocked',
      'blacklist',
      'unlockedLiquidity',
      'concentratedHolders',
      'uncheckedTransfer',
    ],
    claims: ['liveProven', 'openSourceContradicted', 'burnContradicted'],
  },
  {
    address: '0xb7725e8dbda0fee717863f03a71a7956ef42ad97',
    name: 'Harbor Finch',
    symbol: 'HFINCH',
    scannedAt: '2026-12-31T09:18:00Z',
    findings: ['uncheckedTransfer'],
    claims: ['liveProven', 'openSourceProven', 'burnProven'],
  },
  {
    address: '0x8f945bc3c0bbeb5e56ff078bc32406a47c998c40',
    name: 'Tin Orchard',
    symbol: 'TINO',
    scannedAt: '2026-12-31T08:55:00Z',
    staleReason: 'The owner changed the sell tax after this scan.',
    findings: ['activeMint', 'singleOwner', 'changeableTax'],
    claims: ['liveProven', 'openSourceUnproven'],
  },
  {
    address: '0xc7e8017f690dee06072b3a1c4ca56cdecc4d5260',
    name: 'Nine Lanterns',
    symbol: 'LNTRN',
    scannedAt: '2026-12-31T07:31:00Z',
    findings: ['unverifiedSource', 'upgradeable', 'singleOwner', 'concentratedHolders'],
    claims: ['liveProven', 'openSourceUnproven'],
  },
  {
    address: '0x550f88ca4422926c3679eb928f4d2a4c85a270bd',
    name: 'Velvet Anvil',
    symbol: 'ANVL',
    scannedAt: '2026-12-31T06:04:00Z',
    findings: ['singleOwner', 'reentrancy'],
    claims: ['liveProven', 'openSourceProven'],
  },
  {
    address: '0x83899ee37bb0093c232ba255ecf5cf7f5f3f4227',
    name: 'Borrowed Sun',
    symbol: 'BSUN',
    scannedAt: '2026-12-30T22:47:00Z',
    findings: ['unverifiedSource', 'sellBlocked', 'knownScamCode'],
    claims: ['liveContradicted', 'openSourceContradicted'],
  },
  {
    address: '0xc7e073c0f33e71fdfc528837ad45094efa46e00b',
    name: 'Mossgate',
    symbol: 'MOSS',
    scannedAt: '2026-12-30T20:12:00Z',
    findings: [],
    claims: ['liveProven', 'openSourceProven', 'burnProven'],
  },
  {
    address: '0x892f5b2986a74e9cf48f08e730d9800b3f9fffc8',
    name: 'Drift Parcel',
    symbol: 'DRIFT',
    scannedAt: '2026-12-30T17:26:00Z',
    findings: ['unlockedLiquidity', 'changeableTax', 'concentratedHolders'],
    claims: ['liveProven', 'burnContradicted'],
  },
  {
    address: '0x21943d9fde3ea20ecec037d36ded23768fa7df3a',
    name: 'Quillon',
    symbol: 'QLN',
    scannedAt: '2026-12-30T14:09:00Z',
    findings: ['singleOwner'],
    claims: ['liveProven', 'openSourceProven'],
  },
  {
    address: '0x726f370163df0713cd1ce1d74e9a17415f3ac15c',
    name: 'Paperhawk',
    symbol: 'PHAWK',
    scannedAt: '2026-12-29T19:38:00Z',
    findings: ['activeMint', 'blacklist', 'unlockedLiquidity', 'changeableTax'],
    claims: ['liveProven', 'openSourceUnproven'],
  },
  {
    address: '0xabafa0ddc83a906e34d575183352009b1e239461',
    name: 'Low Tide',
    symbol: 'LOWT',
    scannedAt: '2026-12-29T11:52:00Z',
    findings: ['changeableTax', 'concentratedHolders', 'uncheckedTransfer'],
    claims: ['liveProven', 'openSourceProven', 'burnProven'],
  },
];

function createFacts(sample: SampleReport): Report['facts'] {
  const isVerified = !sample.findings.includes('unverifiedSource');
  const isLocked = !sample.findings.includes('unlockedLiquidity');
  const hasSingleOwner = sample.findings.includes('singleOwner');

  return [
    { label: 'Source', value: isVerified ? 'Verified' : 'Not verified' },
    { label: 'Owner', value: hasSingleOwner ? 'Single wallet' : 'Multisig' },
    { label: 'Liquidity', value: isLocked ? 'Locked' : 'Not locked' },
    { label: 'Pool', value: 'Single pool' },
  ];
}

function createHistory(sample: SampleReport): Report['history'] {
  const scan = { date: sample.scannedAt, description: 'Report published' };
  const deployment = {
    date: '2026-12-28T10:15:00Z',
    description: 'Contract deployed',
    hash: sampleHash(3),
  };

  if (!sample.staleReason) {
    return [scan, deployment];
  }

  const ownerAction = {
    date: '2026-12-31T10:20:00Z',
    description: 'Owner changed the sell tax',
    hash: sampleHash(4),
  };

  return [ownerAction, scan, deployment];
}

export function createSampleReport(sample: SampleReport): Report {
  return {
    address: sample.address,
    name: sample.name,
    symbol: sample.symbol,
    scannedAt: sample.scannedAt,
    depth: sample.depth ?? 'deep',
    staleReason: sample.staleReason,
    facts: createFacts(sample),
    findings: sample.findings.map((key) => FINDINGS[key]),
    claims: sample.claims.map((key) => CLAIMS[key]),
    history: createHistory(sample),
  };
}

export const PUBLISHED_REPORTS = SAMPLE_REPORTS.map(createSampleReport);
