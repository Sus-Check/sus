'use client';

import { usePathname } from 'next/navigation';
import { PageHead } from './page-head';
import { getPageForPath } from './pages';

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header>
      <PageHead page={getPageForPath(pathname)} hasFolio={pathname !== '/'} />
    </header>
  );
}
