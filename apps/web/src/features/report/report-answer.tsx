import { summarizeReport, type Report } from '@sus/core';
import { SeverityBadge } from '@/components/badge';
import { TextLink } from '@/components/text-link';
import { getFindingAnchor } from './finding-list';

/** The conclusion in one sentence, with the findings behind it. */
export function ReportAnswer({ report }: { report: Report }) {
  const { sentence, reasons } = summarizeReport(report);

  return (
    <section aria-label="Conclusion" className="max-w-3xl border-ink md:border-t md:pt-5">
      <p className="headline text-3xl lg:text-4xl">{sentence}</p>
      {report.staleReason && <p className="mt-3">{report.staleReason}</p>}
      {reasons.length > 0 && (
        <ol className="mt-4 divide-y divide-rule border-y border-rule">
          {reasons.map((finding) => (
            <li
              key={finding.id}
              className="grid gap-x-4 gap-y-1 py-2.5 sm:grid-cols-[6.5rem_1fr] sm:items-baseline"
            >
              <SeverityBadge severity={finding.severity} />
              <TextLink href={`#${getFindingAnchor(finding)}`}>{finding.title}</TextLink>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
