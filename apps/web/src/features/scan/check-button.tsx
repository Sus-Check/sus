'use client';

import { Search } from 'lucide-react';
import { Button } from '@/components/button';
import { useIsCurrentPage } from '@/features/paper/paper-section';
import { useCheck } from './check-context';

/** Opens the address field where the header has no room for it. */
export function CheckButton() {
  const { openCheck } = useCheck();
  const tabIndex = useIsCurrentPage() ? undefined : -1;

  return (
    <Button data-check variant="secondary" tabIndex={tabIndex} onClick={openCheck}>
      <Search aria-hidden className="size-4" />
      Check token
    </Button>
  );
}
