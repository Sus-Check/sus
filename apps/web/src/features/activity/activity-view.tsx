'use client';

import { Button, ButtonLink } from '@/components/button';
import { Section } from '@/components/page';
import { RequestTable } from '@/features/requests/request-table';
import { useSession } from '@/features/session/use-session';
import { SubmissionTable } from '@/features/submissions/submission-table';
import { useWalletActions } from '@/features/wallet/wallet-provider';

export function ActivityView() {
  const { wallet, requests, submissions } = useSession();
  const { openWallet } = useWalletActions();

  if (!wallet) {
    return (
      <div>
        <p className="mb-5">Connect your wallet to see your audits and findings.</p>
        <Button onClick={openWallet}>Connect wallet</Button>
      </div>
    );
  }

  return (
    <div className="space-y-14">
      <Section title="Audits">
        {requests.length > 0 ? (
          <RequestTable requests={requests} />
        ) : (
          <EmptyActivity
            message="You have not requested an audit."
            action="Request deep audit"
            href="/request"
          />
        )}
      </Section>
      <Section title="Findings">
        {submissions.length > 0 ? (
          <SubmissionTable submissions={submissions} />
        ) : (
          <EmptyActivity
            message="You have not submitted a finding."
            action="Submit a finding"
            href="/submit"
          />
        )}
      </Section>
    </div>
  );
}

interface EmptyActivityProps {
  message: string;
  action: string;
  href: string;
}

function EmptyActivity({ message, action, href }: EmptyActivityProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t-[3px] border-b border-t-ink border-b-rule py-5">
      <p>{message}</p>
      <ButtonLink href={href} variant="secondary">
        {action}
      </ButtonLink>
    </div>
  );
}
