'use client';

import { ButtonLink, Button } from '@/components/button';
import { CopyButton } from '@/components/copy-button';
import { DetailList } from '@/components/detail-list';
import { Dialog } from '@/components/dialog';
import { AddressLink } from '@/components/explorer-link';
import { formatTokenAmount } from '@/components/format';
import { Notice } from '@/components/notice';
import { network } from '@/data/network';
import { sessionStore } from '@/data/session-store';
import type { Wallet } from '@/data/wallet';
import { useSession } from '@/features/session/use-session';
import { useWalletActions } from './wallet-provider';

interface AccountDialogProps {
  wallet: Wallet;
  onClose: () => void;
}

export function AccountDialog({ wallet, onClose }: AccountDialogProps) {
  const { balance, tier } = useSession();
  const { switchNetwork } = useWalletActions();

  function disconnect() {
    sessionStore.update(() => ({ wallet: null }));
    onClose();
  }

  const details = [
    { label: 'Wallet', value: wallet.name },
    { label: 'Address', value: <AddressLink address={wallet.address} /> },
    { label: 'Balance', value: formatTokenAmount(balance) },
    { label: 'Holder tier', value: tier.name },
    { label: 'Audit discount', value: `${tier.discountPercent}%` },
  ];

  return (
    <Dialog label="Wallet" title="Your wallet" onClose={onClose}>
      {!wallet.isCorrectNetwork && (
        <div className="mb-5">
          <Notice
            title="Wrong network"
            action={
              <Button className="whitespace-normal!" onClick={switchNetwork}>
                Switch network
              </Button>
            }
          >
            SUS Check runs on {network.name}.
          </Notice>
        </div>
      )}
      <DetailList details={details} />
      <div className="mt-3">
        <CopyButton value={wallet.address} label="Copy address" />
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={disconnect}>
          Disconnect
        </Button>
        <ButtonLink href="/activity" onClick={onClose}>
          View activity
        </ButtonLink>
      </div>
    </Dialog>
  );
}
