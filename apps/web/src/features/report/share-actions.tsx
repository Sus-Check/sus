import { calculateScore, getScoreLabel, type Report } from '@sus/core';
import { ButtonLink } from '@/components/button';
import { getSiteUrl } from '@/data/site';

function createShareUrl(report: Report): string {
  const score = calculateScore(report);
  const text = `${report.name} has a SUS Score of ${score} (${getScoreLabel(score)}).`;
  const parameters = new URLSearchParams({
    text,
    url: getSiteUrl(`/token/${report.address}`),
  });

  return `https://x.com/intent/post?${parameters}`;
}

export function ShareActions({ report }: { report: Report }) {
  return (
    <ButtonLink href={createShareUrl(report)} variant="secondary" isExternal>
      Share to X
    </ButtonLink>
  );
}
