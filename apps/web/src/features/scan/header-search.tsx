'use client';

import { useId } from 'react';
import { classNames } from '@/components/class-names';
import { Button } from '@/components/button';
import { useIsCurrentPage } from '@/features/paper/paper-section';
import { useAddressSearch } from './use-address-search';

/** The address field on one line, for the header. Its error floats over the page. */
export function HeaderSearch({ className }: { className?: string }) {
  const { error, clearError, openAddress } = useAddressSearch();
  const tabIndex = useIsCurrentPage() ? undefined : -1;
  const id = useId();

  return (
    <form
      noValidate
      data-check
      onSubmit={openAddress}
      className={classNames('relative', className)}
    >
      <label htmlFor={id} className="sr-only">
        Token address to check
      </label>
      <input
        id={id}
        name="address"
        placeholder="0x… token address"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        tabIndex={tabIndex}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={clearError}
        className={classNames(
          'h-11 w-full min-w-0 border border-r-0 bg-paper px-3 font-mono text-base placeholder:text-soft',
          error ? 'border-rust' : 'border-ink',
        )}
      />
      <Button type="submit" tabIndex={tabIndex}>
        Check
      </Button>
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="agate absolute inset-x-0 top-full z-20 mt-1 border border-rust bg-paper p-3 font-bold text-rust"
        >
          {error}
        </p>
      )}
    </form>
  );
}
