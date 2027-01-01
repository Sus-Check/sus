import { createPageMetadata } from '@/features/paper/page-metadata';

export const metadata = createPageMetadata('/methodology');

/** The shared layout prints every page, so this route adds only its address. */
export default function PaperRoute() {
  return null;
}
