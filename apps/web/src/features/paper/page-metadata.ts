import type { Metadata } from 'next';
import { getPageForPath, getTabTitle } from '@/features/layout/pages';

export function createPageMetadata(href: string): Metadata {
  const title = getTabTitle(getPageForPath(href));

  return {
    ...(title && { title }),
    alternates: { canonical: href },
  };
}
