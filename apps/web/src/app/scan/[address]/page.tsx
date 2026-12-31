import { parseAddress, shortenHex } from '@sus/core';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Desk } from '@/components/desk';
import { ScanProgress } from '@/features/scan/scan-progress';

export const metadata: Metadata = { title: 'Quick scan' };

interface ScanPageProps {
  params: Promise<{ address: string }>;
}

export default async function ScanPage({ params }: ScanPageProps) {
  const { address: input } = await params;
  const address = parseAddress(input);

  if (!address) {
    notFound();
  }

  return (
    <Desk
      label="The desk · Scan in progress"
      title="Quick scan"
      picture={{ scene: 'audit', color: 'yellow' }}
      description={`Checking ${shortenHex(address)}. The report opens when the scan is done.`}
    >
      <ScanProgress address={address} />
    </Desk>
  );
}
