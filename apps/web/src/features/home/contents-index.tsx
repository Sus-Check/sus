import Link from 'next/link';
import { Box } from '@/components/box';
import { SITE_PAGES } from '@/features/layout/pages';

/** The index box: every page with a dotted leader to its number. */
export function ContentsIndex() {
  return (
    <Box title="Index">
      <ul>
        {SITE_PAGES.slice(1).map((page) => (
          <li key={page.href}>
            <Link
              href={page.href}
              className="flex items-baseline gap-2 py-1 hover:underline"
            >
              <span className="headline text-2xl">{page.title}</span>
              <span aria-hidden className="leader grow" />
              <span className="agate">{page.tag}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Box>
  );
}
