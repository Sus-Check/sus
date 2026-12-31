import type { Metadata } from 'next';
import { Desk } from '@/components/desk';
import { PAGE_DESKS } from '@/features/layout/page-desks';
import { SubmissionForm } from '@/features/submissions/submission-form';

export const metadata: Metadata = { title: 'Submit a finding' };

interface SubmitPageProps {
  searchParams: Promise<{ address?: string }>;
}

export default async function SubmitPage({ searchParams }: SubmitPageProps) {
  const { address = '' } = await searchParams;

  return (
    <Desk {...PAGE_DESKS.bounties}>
      <SubmissionForm initialAddress={address} />
    </Desk>
  );
}
