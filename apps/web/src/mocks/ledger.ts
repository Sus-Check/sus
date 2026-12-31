import type { LedgerEntry } from '@/data/ledger';
import { sampleHash } from './sample-hash';

export const PUBLIC_LEDGER: LedgerEntry[] = [
  {
    id: 'L-2208',
    date: '2026-12-31T11:12:00Z',
    type: 'payment',
    description: 'Priority deep audit, Nine Lanterns',
    amount: 1_250,
    wallet: '0xabafa0ddc83a906e34d575183352009b1e239461',
    hash: sampleHash(0),
  },
  {
    id: 'L-2207',
    date: '2026-12-31T10:58:00Z',
    type: 'payment',
    description: 'Project audit, Quillon',
    amount: 4_000,
    wallet: '0x25cb37b5a2102914e2881bc9167bdc6961ee3b49',
    hash: sampleHash(1),
  },
  {
    id: 'L-2206',
    date: '2026-12-31T09:03:00Z',
    type: 'bounty',
    description: 'Approved finding, Drift Parcel',
    amount: 1_500,
    wallet: '0x726f370163df0713cd1ce1d74e9a17415f3ac15c',
    hash: sampleHash(5),
  },
  {
    id: 'L-2205',
    date: '2026-12-31T09:03:00Z',
    type: 'bond',
    description: 'Bond returned, Drift Parcel',
    amount: 250,
    wallet: '0x726f370163df0713cd1ce1d74e9a17415f3ac15c',
    hash: sampleHash(6),
  },
  {
    id: 'L-2201',
    date: '2026-12-31T08:21:00Z',
    type: 'payment',
    description: 'Deep audit, Copper Wren',
    amount: 500,
    wallet: '0x21943d9fde3ea20ecec037d36ded23768fa7df3a',
    hash: sampleHash(2),
  },
  {
    id: 'L-2203',
    date: '2026-12-30T21:44:00Z',
    type: 'bond',
    description: 'Bond lost, rejected finding on Mossgate',
    amount: 250,
    wallet: '0x892f5b2986a74e9cf48f08e730d9800b3f9fffc8',
    hash: sampleHash(7),
  },
];
