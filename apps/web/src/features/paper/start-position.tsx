'use client';

import { START_POSITION_SCRIPT } from './start-position-script';

/** Runs only in the page that the server sends. Later, `PaperPosition` does the work. */
export function StartPosition() {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: START_POSITION_SCRIPT }}
    />
  );
}
