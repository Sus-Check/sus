import type { ReactNode } from 'react';
import { PageTitle } from '@/features/paper/page-title';

/**
 * The front page headline, sized to fill the column. Its last words are reversed
 * out of a slab of ink, beside the one thing a reader came to do.
 */
export function Banner({ children }: { children: ReactNode }) {
  return (
    <div className="@container my-3">
      <div className="bg-ink">
        <PageTitle className="headline registers text-[16cqw] leading-[0.9] text-wrap! @4xl:text-[11.8cqw]">
          <span className="print-in block bg-paper pb-[0.08em]">
            Check the contract before
          </span>{' '}
          <span className="block w-fit px-[0.1em] pt-[0.02em] pb-[0.14em] text-paper">
            you buy
          </span>
        </PageTitle>
        <div className="p-4 text-paper @4xl:-mt-[11.6cqw] @4xl:ml-[34%] @4xl:flex @4xl:min-h-[11.6cqw] @4xl:flex-col @4xl:justify-center @4xl:py-3">
          {children}
        </div>
      </div>
    </div>
  );
}
