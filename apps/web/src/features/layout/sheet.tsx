'use client';

import { usePathname } from 'next/navigation';
import { Suspense, type ReactNode } from 'react';
import { Loading } from '@/components/loading';
import { PagePrinting } from '@/features/motion/page-printing';
import { PageFoot } from './page-foot';
import { PageHead } from './page-head';
import { getPageForPath } from './pages';

/** A page on its own sheet of paper, such as a token report. */
export function Sheet({ children }: { children: ReactNode }) {
  const page = getPageForPath(usePathname());

  return (
    <div className="mx-auto max-w-[96rem]">
      <header>
        <PageHead page={page} hasFolio />
      </header>
      <main id="content" className="px-4 md:px-8 lg:px-12">
        <Suspense fallback={<Loading />}>
          {children}
          <PagePrinting />
        </Suspense>
      </main>
      <PageFoot page={page} />
    </div>
  );
}
