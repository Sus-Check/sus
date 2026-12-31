import type { Report } from '@sus/core';
import { JumpLink } from '@/components/text-link';

/** The rest of the lead story: every finding, then one claim against its proof. */
export function ContinuedStory({ report }: { report: Report }) {
  const otherFindings = report.findings.slice(1);
  const falseClaim = report.claims.find((claim) => claim.status === 'contradicted');

  return (
    <section>
      <p className="label mb-4">More from the report · {report.name}</p>
      <div
        data-print="text"
        className="gap-6 [column-rule:1px_solid_var(--rule)] md:columns-2"
      >
        {otherFindings.map((finding) => (
          <p key={finding.id} className="mb-3 break-inside-avoid">
            <b className="agate font-bold uppercase">{finding.title}.</b>{' '}
            {finding.explanation}
          </p>
        ))}
      </div>
      <JumpLink href={`/token/${report.address}`}>See the code behind each one</JumpLink>
      {falseClaim && (
        <div data-print="box" className="mt-8 grid border border-ink md:grid-cols-2">
          <div className="p-4">
            <p className="label mb-2">On the website</p>
            <p className="headline text-3xl lg:text-4xl">{falseClaim.statement}</p>
          </div>
          <div className="bg-ink p-4 text-paper">
            <p className="label mb-2">In the contract</p>
            <p className="headline text-3xl lg:text-4xl">{falseClaim.explanation}</p>
          </div>
        </div>
      )}
    </section>
  );
}
