import type { ReactNode } from 'react';
import { classNames } from './class-names';

interface BoxProps {
  title: string;
  /** Printed from edge to edge under the title. */
  picture?: ReactNode;
  /** Prints the box as light type on ink. */
  isReversed?: boolean;
  className?: string;
  children: ReactNode;
}

/** A ruled newspaper box with its title in a bar. */
export function Box({
  title,
  picture,
  isReversed = false,
  className,
  children,
}: BoxProps) {
  return (
    <section
      data-print="box"
      className={classNames(
        'border-2 border-ink',
        isReversed && 'bg-ink text-paper',
        className,
      )}
    >
      <h2
        className={classNames(
          'label px-3 py-2',
          isReversed ? 'bg-paper text-ink' : 'bg-ink text-paper',
        )}
      >
        {title}
      </h2>
      {picture}
      <div className="p-3">{children}</div>
    </section>
  );
}
