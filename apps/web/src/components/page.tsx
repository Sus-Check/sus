import type { ReactNode } from 'react';
import { PageTitle } from '@/features/paper/page-title';
import { classNames } from './class-names';
import type { HeadingStyle } from './section-heading';

const OPENER_STYLES: Record<HeadingStyle, string> = {
  slab: 'bg-ink px-4 py-5 text-paper lg:px-6',
  outline: 'border-[3px] border-ink px-4 py-4 lg:px-6',
  leaded: 'border-y-[14px] border-yellow py-5',
};

interface PageOpenerProps {
  title: string;
  description?: string;
  action?: ReactNode;
  style?: HeadingStyle;
}

/** The name of a page, set as large as the column allows. */
export function PageOpener({
  title,
  description,
  action,
  style = 'slab',
}: PageOpenerProps) {
  return (
    <header
      className={classNames(
        'mb-8 grid items-end gap-x-10 gap-y-4 lg:grid-cols-[auto_1fr]',
        OPENER_STYLES[style],
      )}
    >
      <PageTitle className="headline registers print-in text-[clamp(4rem,12vw,11rem)] leading-[0.86]">
        {title}
      </PageTitle>
      <div className="space-y-4 lg:pb-2">
        {description && (
          <p data-print="text" className="headline max-w-xl text-3xl lg:text-5xl">
            {description}
          </p>
        )}
        {action && <div data-print="text">{action}</div>}
      </div>
    </header>
  );
}

interface PageProps extends PageOpenerProps {
  children: ReactNode;
}

export function Page({ children, ...opener }: PageProps) {
  return (
    <div className="py-6">
      <PageOpener {...opener} />
      {children}
    </div>
  );
}

interface SectionProps {
  /** Lets links on the same page go to this section. */
  id?: string;
  title: string;
  action?: ReactNode;
  children: ReactNode;
}

export function Section({ id, title, action, children }: SectionProps) {
  return (
    <section id={id}>
      <header className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 data-print="headline" className="headline registers text-4xl lg:text-5xl">
          {title}
        </h2>
        {action}
      </header>
      {children}
    </section>
  );
}
