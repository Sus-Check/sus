import Link from 'next/link';
import { classNames } from './class-names';

export interface LinkTab {
  label: string;
  href: string;
  isActive: boolean;
}

interface LinkTabsProps {
  label: string;
  tabs: LinkTab[];
}

/** Tabs that live in the URL, so a view can be shared and reloaded. */
export function LinkTabs({ label, tabs }: LinkTabsProps) {
  return (
    <nav
      data-stays
      data-print="text"
      aria-label={label}
      className="mb-6 flex flex-wrap gap-1.5"
    >
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          scroll={false}
          aria-current={tab.isActive ? 'page' : undefined}
          className={classNames(
            'agate flex min-h-11 items-center border border-ink px-4 font-bold',
            tab.isActive ? 'bg-ink text-paper' : 'hover:bg-shade',
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
