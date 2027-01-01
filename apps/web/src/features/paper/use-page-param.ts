import { usePathname, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useSectionHref } from './paper-section';

/**
 * Reads an option from the address of this page. It keeps the value while the reader
 * is on another page, so nothing changes length out of sight.
 */
export function usePageParam(name: string): string | null {
  const href = useSectionHref();
  const pathname = usePathname();
  const current = useSearchParams().get(name);
  const isHere = href === pathname;
  const [value, setValue] = useState(isHere ? current : null);

  if (isHere && value !== current) {
    setValue(current);
  }

  return isHere ? current : value;
}
