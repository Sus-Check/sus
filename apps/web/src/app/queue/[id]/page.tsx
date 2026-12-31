import type { Metadata } from 'next';
import { listPublicRequests } from '@/data/requests';
import { RequestProgress } from '@/features/requests/request-progress';

export const metadata: Metadata = { title: 'Audit progress' };

interface RequestPageProps {
  params: Promise<{ id: string }>;
}

export default async function RequestPage({ params }: RequestPageProps) {
  const { id } = await params;
  const publicRequests = await listPublicRequests();

  return <RequestProgress id={id} publicRequests={publicRequests} />;
}
