import type { Address, TransactionHash } from '@sus/core';
import { PUBLIC_REQUESTS } from '@/mocks/requests';
import { TIMING } from '@/mocks/timing';
import type { AuditLane } from './pricing';

export type RequestStatus = 'queued' | 'running' | 'completed';

export interface AuditRequest {
  id: string;
  address: Address;
  tokenName?: string;
  kind: 'deep' | 'project';
  lane: AuditLane;
  amount: number;
  createdAt: string;
  hash: TransactionHash;
}

export interface AuditRequestEntry extends AuditRequest {
  status: RequestStatus;
}

export async function listPublicRequests(): Promise<AuditRequestEntry[]> {
  return PUBLIC_REQUESTS;
}

function getRequestStatus(request: AuditRequest, now: number): RequestStatus {
  const queueTime =
    request.lane === 'priority' ? TIMING.priorityQueue : TIMING.standardQueue;
  const elapsed = now - Date.parse(request.createdAt);

  if (elapsed < queueTime) {
    return 'queued';
  }

  return elapsed < queueTime + TIMING.audit ? 'running' : 'completed';
}

export function withRequestStatus(request: AuditRequest, now: number): AuditRequestEntry {
  return { ...request, status: getRequestStatus(request, now) };
}
