import type { Metadata } from 'next';
import { Desk } from '@/components/desk';
import { getTokenReports } from '@/data/reports';
import { DeepAuditForm } from '@/features/requests/deep-audit-form';

export const metadata: Metadata = { title: 'Request a deep audit' };

interface RequestFormPageProps {
  searchParams: Promise<{ address?: string }>;
}

export default async function RequestFormPage({ searchParams }: RequestFormPageProps) {
  const { address = '' } = await searchParams;
  const reports = await getTokenReports(address);
  const tokenName = reports?.isPublished ? reports.current.name : undefined;

  return (
    <Desk
      label="The desk · Deep audit"
      title="Request a deep audit"
      picture={{ scene: 'audit', color: 'yellow' }}
      description="A deep audit adds code analysis and checks the project’s public claims."
    >
      <DeepAuditForm initialAddress={address} tokenName={tokenName} />
    </Desk>
  );
}
