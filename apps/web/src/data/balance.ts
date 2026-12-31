import { STARTING_BALANCE } from '@/mocks/wallet';
import type { AuditRequest } from './requests';
import type { SubmissionEntry } from './submissions';

function getSubmissionChange(submission: SubmissionEntry): number {
  const payout =
    submission.status === 'approved' ? submission.bond + submission.bounty : 0;

  return payout - submission.bond;
}

export function calculateBalance(
  requests: AuditRequest[],
  submissions: SubmissionEntry[],
): number {
  const spent = requests.reduce((total, request) => total + request.amount, 0);
  const change = submissions.reduce(
    (total, submission) => total + getSubmissionChange(submission),
    0,
  );

  return STARTING_BALANCE - spent + change;
}
