import type { ReactNode } from 'react';
import { Paper } from '@/features/paper/paper';

/** Pages read the address, so each request renders its own page as the current one. */
export const dynamic = 'force-dynamic';

export default function PaperLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Paper />
      {children}
    </>
  );
}
