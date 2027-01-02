import type { Address, TransactionHash } from '@sus/core';
import { getApiBaseUrl } from './api';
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

const PRIORITY_QUEUE_MS = 10_000;
const STANDARD_QUEUE_MS = 20_000;
const AUDIT_DURATION_MS = 20_000;

export async function listPublicRequests(): Promise<AuditRequestEntry[]> {
  const apiUrl = getApiBaseUrl();
  if (!apiUrl) {
    return [];
  }

  const response = await fetch(`${apiUrl}/requests?limit=50`, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`API requests fetch failed (${response.status}).`);
  }

  const payload = (await response.json()) as { items: AuditRequestEntry[] };
  return payload.items;
}

function getRequestStatus(request: AuditRequest, now: number): RequestStatus {
  const queueTime = request.lane === 'priority' ? PRIORITY_QUEUE_MS : STANDARD_QUEUE_MS;
  const elapsed = now - Date.parse(request.createdAt);

  if (elapsed < queueTime) {
    return 'queued';
  }

  return elapsed < queueTime + AUDIT_DURATION_MS ? 'running' : 'completed';
}

export function withRequestStatus(request: AuditRequest, now: number): AuditRequestEntry {
  return { ...request, status: getRequestStatus(request, now) };
}
