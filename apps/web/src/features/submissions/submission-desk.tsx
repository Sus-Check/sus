'use client';

import { usePageParam } from '@/features/paper/use-page-param';
import { SubmissionForm } from './submission-form';

/** Starts the form again when the reader comes from the report of another token. */
export function SubmissionDesk() {
  const address = usePageParam('address') ?? '';

  return <SubmissionForm key={address} initialAddress={address} />;
}
