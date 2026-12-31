export interface Figure {
  value: string;
  label: string;
}

/** A ruled row of large numbers. */
export function Figures({ figures }: { figures: Figure[] }) {
  return (
    <dl
      data-print="text"
      className="grid grid-cols-2 border-t-[3px] border-b border-ink border-b-rule md:grid-cols-4"
    >
      {figures.map((figure) => (
        <div
          key={figure.label}
          className="flex flex-col-reverse justify-end border-rule px-3 pt-3 pb-3 odd:border-r odd:pl-0 md:not-last:border-r md:not-first:pl-3"
        >
          <dt className="label">{figure.label}</dt>
          <dd className="headline mb-2 text-7xl md:text-8xl">{figure.value}</dd>
        </div>
      ))}
    </dl>
  );
}
