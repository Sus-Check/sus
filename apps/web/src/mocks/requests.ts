import type { AuditRequestEntry } from '@/data/requests';
import { sampleHash } from './sample-hash';

export const PUBLIC_REQUESTS: AuditRequestEntry[] = [
  {
    id: 'R-1042',
    address: '0xc7e8017f690dee06072b3a1c4ca56cdecc4d5260',
    tokenName: 'Nine Lanterns',
    kind: 'deep',
    lane: 'priority',
    amount: 1_250,
    createdAt: '2026-12-31T11:12:00Z',
    hash: sampleHash(0),
    status: 'running',
  },
  {
    id: 'R-1041',
    address: '0x21943d9fde3ea20ecec037d36ded23768fa7df3a',
    tokenName: 'Quillon',
    kind: 'project',
    lane: 'standard',
    amount: 4_000,
    createdAt: '2026-12-31T10:58:00Z',
    hash: sampleHash(1),
    status: 'queued',
  },
  {
    id: 'R-1039',
    address: '0x00e2ac260371fbaee19ba9409ef21cb282513526',
    tokenName: 'Copper Wren',
    kind: 'deep',
    lane: 'standard',
    amount: 500,
    createdAt: '2026-12-31T08:21:00Z',
    hash: sampleHash(2),
    status: 'completed',
  },
  {
    id: 'R-1038',
    address: '0xb7725e8dbda0fee717863f03a71a7956ef42ad97',
    tokenName: 'Harbor Finch',
    kind: 'project',
    lane: 'standard',
    amount: 4_000,
    createdAt: '2026-12-31T07:40:00Z',
    hash: sampleHash(3),
    status: 'completed',
  },
];
