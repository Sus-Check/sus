import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTokenReports } from '@/data/reports';
import { TokenReport } from '@/features/report/token-report';

interface TokenPageProps {
  params: Promise<{ address: string }>;
}

export async function generateMetadata({ params }: TokenPageProps): Promise<Metadata> {
  const { address } = await params;
  const reports = await getTokenReports(address);

  return { title: reports?.isPublished ? reports.current.name : 'Token report' };
}

export default async function TokenPage({ params }: TokenPageProps) {
  const { address } = await params;
  const reports = await getTokenReports(address);

  if (!reports) {
    notFound();
  }

  return <TokenReport reports={reports} />;
}
