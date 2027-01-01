'use client';

import { Search } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getDocumentKey } from '@/features/layout/pages';
import { usePress } from '@/features/press/press-provider';
import { useCheck } from './check-context';

/** True while no address field or check button of the page is on the screen. */
function useIsCheckAway(): boolean {
  const documentKey = getDocumentKey(usePathname());
  const [isAway, setIsAway] = useState(false);

  useEffect(() => {
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) =>
        isIntersecting ? visible.add(target) : visible.delete(target),
      );
      setIsAway(visible.size === 0);
    });

    document
      .querySelectorAll('[data-check]')
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [documentKey]);

  return isAway;
}

/** Keeps the check at hand in the bottom bar while the one of the page is out of sight. */
export function CheckTool() {
  const { openCheck } = useCheck();
  const { frontPage, closePressView } = usePress();
  const isCheckAway = useIsCheckAway();

  if (!isCheckAway && !frontPage) {
    return null;
  }

  function startCheck() {
    closePressView();
    openCheck();
  }

  return (
    <button
      type="button"
      onClick={startCheck}
      className="flex items-center gap-2 bg-ink px-4 font-bold whitespace-nowrap text-paper -outline-offset-4"
    >
      <Search aria-hidden className="size-4" />
      Check token
    </button>
  );
}
