'use client';

import type { AuditRequestEntry } from '@/data/requests';
import { useSession } from '@/features/session/use-session';
import { RequestTable } from './request-table';

const STATUS_ORDER = { running: 0, queued: 1, completed: 2 };
const LANE_ORDER = { priority: 0, standard: 1 };

function compareRequests(first: AuditRequestEntry, second: AuditRequestEntry): number {
  return (
    STATUS_ORDER[first.status] - STATUS_ORDER[second.status] ||
    LANE_ORDER[first.lane] - LANE_ORDER[second.lane] ||
    first.createdAt.localeCompare(second.createdAt)
  );
}

export function RequestQueue({
  publicRequests,
}: {
  publicRequests: AuditRequestEntry[];
}) {
  const { requests } = useSession();
  const sorted = [...requests, ...publicRequests].sort(compareRequests);

  return <RequestTable requests={sorted} />;
}
