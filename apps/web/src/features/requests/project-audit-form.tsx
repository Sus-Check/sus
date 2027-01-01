'use client';

import { useState, type FormEvent } from 'react';
import { AddressField } from '@/components/address-field';
import { TextField } from '@/components/form-field';
import { formatTokenAmount } from '@/components/format';
import { PRICES } from '@/data/pricing';
import { WalletSubmitButton } from '@/features/wallet/wallet-submit-button';
import { useAddressInput } from './use-address-input';
import { useAuditPayment } from './use-audit-payment';

export function ProjectAuditForm() {
  const addressInput = useAddressInput('');
  const [projectName, setProjectName] = useState('');
  const [nameError, setNameError] = useState<string>();
  const payForAudit = useAuditPayment();

  function submit(event: FormEvent) {
    event.preventDefault();
    const address = addressInput.validate();
    const tokenName = projectName.trim();
    setNameError(tokenName ? undefined : 'Enter the project name.');

    if (!address || !tokenName) {
      return;
    }

    payForAudit({
      title: 'Review project audit',
      address,
      tokenName,
      kind: 'project',
      lane: 'standard',
      price: PRICES.projectAudit,
    });
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-6">
      <TextField
        label="Project name"
        value={projectName}
        error={nameError}
        onChange={(event) => setProjectName(event.target.value)}
      />
      <AddressField
        value={addressInput.value}
        error={addressInput.error}
        onChange={(event) => addressInput.change(event.target.value)}
      />
      <TextField
        label="Website"
        name="website"
        type="url"
        placeholder="https://example.com…"
        hint="Optional. We compare its claims with the contract."
      />
      <TextField
        label="Source code repository"
        name="repository"
        type="url"
        placeholder="https://example.com/code…"
        hint="Optional. We compare the code with the deployed bytecode."
      />
      <TextField
        label="X account"
        name="account"
        placeholder="@project…"
        hint="Optional."
      />
      <p data-print="text">
        The audit costs {formatTokenAmount(PRICES.projectAudit)} before your tier
        discount. Payment never changes the score.
      </p>
      <WalletSubmitButton>Review payment</WalletSubmitButton>
    </form>
  );
}
