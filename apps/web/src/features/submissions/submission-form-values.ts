import type { Severity } from '@sus/core';

export interface SubmissionValues {
  title: string;
  severity: Severity;
  explanation: string;
  evidence: string;
}

export type SubmissionErrors = Partial<Record<keyof SubmissionValues, string>>;

const REQUIRED_MESSAGES = {
  title: 'Enter a short title.',
  explanation: 'Explain what can go wrong.',
  evidence: 'Add a code line or transaction. Findings without evidence are rejected.',
};

type RequiredField = keyof typeof REQUIRED_MESSAGES;

const REQUIRED_FIELDS = Object.keys(REQUIRED_MESSAGES) as RequiredField[];

export function validateSubmission(values: SubmissionValues): SubmissionErrors {
  const missingFields = REQUIRED_FIELDS.filter((field) => !values[field].trim());
  return Object.fromEntries(
    missingFields.map((field) => [field, REQUIRED_MESSAGES[field]]),
  );
}
