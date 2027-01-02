import type { Address, Finding, Severity, TransactionHash } from '@sus/core';

export type SubmissionStatus = 'reviewing' | 'approved' | 'rejected';

export interface Submission {
  id: string;
  address: Address;
  title: string;
  severity: Severity;
  explanation: string;
  evidence: string;
  bond: number;
  bounty: number;
  createdAt: string;
  hash: TransactionHash;
  outcome: 'approved' | 'rejected';
}

export interface SubmissionEntry extends Submission {
  status: SubmissionStatus;
  reviewedAt: string;
  payoutHash: TransactionHash;
}

const FINDING_REVIEW_MS = 20_000;

export function withSubmissionStatus(
  submission: Submission,
  now: number,
): SubmissionEntry {
  const reviewedAt = Date.parse(submission.createdAt) + FINDING_REVIEW_MS;

  return {
    ...submission,
    status: now < reviewedAt ? 'reviewing' : submission.outcome,
    reviewedAt: new Date(reviewedAt).toISOString(),
    payoutHash: submission.hash,
  };
}

export function toAuditorFinding(submission: Submission): Finding {
  return {
    id: submission.id,
    checkId: 'vulnerabilities',
    severity: submission.severity,
    title: submission.title,
    explanation: submission.explanation,
    evidence: { kind: 'note', description: submission.evidence },
    source: 'auditor',
  };
}
