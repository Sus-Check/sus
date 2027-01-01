import type { ReactNode } from 'react';
import { classNames } from '@/components/class-names';
import { INK_FILLS, type InkColor } from '@/components/tone';

export function getTabStyle(isActive: boolean): string {
  return classNames(
    'group agate flex min-h-11 flex-col border border-ink font-bold whitespace-nowrap transition-colors active:translate-y-px',
    isActive ? 'bg-ink text-paper' : 'hover:bg-ink hover:text-paper',
  );
}

/** What a tab shows: its ink color on top, and its name. */
export function TabFace({ color, children }: { color: InkColor; children: ReactNode }) {
  return (
    <>
      <span
        aria-hidden
        className={classNames(
          'h-2 transition-[height] group-hover:h-3',
          INK_FILLS[color],
        )}
      />
      <span className="flex grow items-center gap-1.5 px-2.5 xl:px-3.5">{children}</span>
    </>
  );
}
