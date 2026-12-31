import { calculateScore, getScoreLabel } from '@sus/core';
import { SHARE_COLORS } from '@/components/share-colors';
import { getTokenReports } from '@/data/reports';

interface BadgeContext {
  params: Promise<{ address: string }>;
}

function createBadge(score: number): string {
  const label = getScoreLabel(score);

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="200" height="40" role="img" aria-label="SUS Checked, ${score}, ${label}">
      <rect x="1" y="1" width="198" height="38" fill="${SHARE_COLORS.paper}" stroke="${SHARE_COLORS.ink}" stroke-width="2" />
      <rect width="96" height="40" fill="${SHARE_COLORS.ink}" />
      <rect x="104" y="14" width="12" height="12" fill="${SHARE_COLORS[label]}" />
      <g font-family="sans-serif" font-size="13" font-weight="bold">
        <text x="9" y="25" fill="${SHARE_COLORS.paper}">SUS Checked</text>
        <text x="190" y="25" text-anchor="end" fill="${SHARE_COLORS.ink}">${score} ${label}</text>
      </g>
    </svg>
  `.trim();
}

export async function GET(_request: Request, { params }: BadgeContext) {
  const { address } = await params;
  const reports = await getTokenReports(address);

  if (!reports) {
    return new Response('Invalid contract address.', { status: 404 });
  }

  const badge = createBadge(calculateScore(reports.afterDeepAudit));

  return new Response(badge, { headers: { 'content-type': 'image/svg+xml' } });
}
