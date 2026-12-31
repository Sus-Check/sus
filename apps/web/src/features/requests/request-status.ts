import type { AuditRequest, RequestStatus } from '@/data/requests';

export const REQUEST_STATUS_NAMES: Record<RequestStatus, string> = {
  queued: 'Queued',
  running: 'Running',
  completed: 'Completed',
};

export const REQUEST_KIND_NAMES: Record<AuditRequest['kind'], string> = {
  deep: 'Deep audit',
  project: 'Project audit',
};
