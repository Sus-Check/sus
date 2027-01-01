'use client';

import { useState, type ReactNode } from 'react';
import { useIsCurrentPage } from './paper-section';

interface PageTitleProps {
  className: string;
  children: ReactNode;
}

/** The main heading. Pages that the reader is not on count as one level lower. */
export function PageTitle({ className, children }: PageTitleProps) {
  const isCurrent = useIsCurrentPage();
  // The tag stays, so that scrolling to another page does not print the title again.
  const [Tag] = useState<'h1' | 'h2'>(isCurrent ? 'h1' : 'h2');

  return (
    <Tag aria-level={isCurrent ? 1 : 2} data-print="headline" className={className}>
      {children}
    </Tag>
  );
}
