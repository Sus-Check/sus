import type { ComponentProps } from 'react';
import { TextField } from './form-field';

export const ADDRESS_ERROR =
  'Enter a full contract address: 0x followed by 40 letters and numbers.';

interface AddressFieldProps extends Omit<ComponentProps<'input'>, 'className'> {
  error?: string;
}

export function AddressField(props: AddressFieldProps) {
  return (
    <TextField
      label="Contract address"
      placeholder="0x…"
      autoComplete="off"
      autoCapitalize="none"
      spellCheck={false}
      className="font-mono"
      {...props}
    />
  );
}
