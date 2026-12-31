'use client';

import { useState, type FormEvent } from 'react';
import { AddressField } from '@/components/address-field';
import { getLanePrice, type AuditLane } from '@/data/pricing';
import { WalletSubmitButton } from '@/features/wallet/wallet-submit-button';
import { LanePicker } from './lane-picker';
import { useAddressInput } from './use-address-input';
import { useAuditPayment } from './use-audit-payment';

interface DeepAuditFormProps {
  initialAddress: string;
  tokenName?: string;
}

export function DeepAuditForm({ initialAddress, tokenName }: DeepAuditFormProps) {
  const addressInput = useAddressInput(initialAddress);
  const [lane, setLane] = useState<AuditLane>('standard');
  const payForAudit = useAuditPayment();

  function submit(event: FormEvent) {
    event.preventDefault();
    const address = addressInput.validate();

    if (!address) {
      return;
    }

    payForAudit({
      title: 'Review deep audit',
      address,
      tokenName: address === initialAddress ? tokenName : undefined,
      kind: 'deep',
      lane,
      price: getLanePrice(lane),
    });
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-6">
      <AddressField
        value={addressInput.value}
        error={addressInput.error}
        onChange={(event) => addressInput.change(event.target.value)}
      />
      <LanePicker value={lane} onChange={setLane} />
      <WalletSubmitButton>Review payment</WalletSubmitButton>
    </form>
  );
}
