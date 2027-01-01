import type { ReactNode } from 'react';

export interface Detail {
  label: string;
  value: ReactNode;
}

/** Labels and values joined by dotted leaders, like a newspaper index. */
export function DetailList({ details }: { details: Detail[] }) {
  return (
    <dl className="agate">
      {details.map((detail) => (
        <div
          key={detail.label}
          data-print="text"
          className="flex items-baseline gap-2 py-1.5"
        >
          <dt>{detail.label}</dt>
          <span aria-hidden className="leader min-w-4 grow" />
          <dd className="min-w-0 text-right font-bold break-words">{detail.value}</dd>
        </div>
      ))}
    </dl>
  );
}
