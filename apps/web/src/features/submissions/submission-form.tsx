'use client';

import type { Severity } from '@sus/core';
import { useState, type FormEvent } from 'react';
import { AddressField } from '@/components/address-field';
import { SelectField, TextAreaField, TextField } from '@/components/form-field';
import { useAddressInput } from '@/features/requests/use-address-input';
import { WalletSubmitButton } from '@/features/wallet/wallet-submit-button';
import {
  validateSubmission,
  type SubmissionErrors,
  type SubmissionValues,
} from './submission-form-values';
import { useBondPayment } from './use-bond-payment';

const SEVERITY_OPTIONS: { value: Severity; label: string }[] = [
  { value: 'critical', label: 'Critical: holders can lose everything' },
  { value: 'high', label: 'High: the owner can harm holders' },
  { value: 'medium', label: 'Medium: harm needs special conditions' },
  { value: 'low', label: 'Low: limited effect' },
];

const EMPTY_VALUES: SubmissionValues = {
  title: '',
  severity: 'high',
  explanation: '',
  evidence: '',
};

export function SubmissionForm({ initialAddress }: { initialAddress: string }) {
  const addressInput = useAddressInput(initialAddress);
  const [values, setValues] = useState(EMPTY_VALUES);
  const [errors, setErrors] = useState<SubmissionErrors>({});
  const payBond = useBondPayment();

  function changeValue(change: Partial<SubmissionValues>) {
    setValues((current) => ({ ...current, ...change }));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const address = addressInput.validate();
    const nextErrors = validateSubmission(values);
    setErrors(nextErrors);

    if (address && Object.keys(nextErrors).length === 0) {
      payBond(address, values);
    }
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-6">
      <AddressField
        value={addressInput.value}
        error={addressInput.error}
        onChange={(event) => addressInput.change(event.target.value)}
      />
      <TextField
        label="Title"
        value={values.title}
        error={errors.title}
        placeholder="Owner can pause transfers…"
        onChange={(event) => changeValue({ title: event.target.value })}
      />
      <SelectField
        label="Severity"
        value={values.severity}
        options={SEVERITY_OPTIONS}
        onChange={(event) => changeValue({ severity: event.target.value as Severity })}
      />
      <TextAreaField
        label="Explanation"
        value={values.explanation}
        error={errors.explanation}
        onChange={(event) => changeValue({ explanation: event.target.value })}
      />
      <TextField
        label="Evidence"
        value={values.evidence}
        error={errors.evidence}
        hint="A file and line number, or a transaction hash."
        placeholder="Token.sol, line 88…"
        onChange={(event) => changeValue({ evidence: event.target.value })}
      />
      <WalletSubmitButton>Review bond</WalletSubmitButton>
    </form>
  );
}
