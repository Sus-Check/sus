import type { Metadata } from 'next';
import { getPageForPath } from '@/features/layout/pages';

export function createPageMetadata(href: string): Metadata {
  const { documentTitle } = getPageForPath(href);

  return {
    ...(documentTitle && { title: documentTitle }),
    alternates: { canonical: href },
  };
}
