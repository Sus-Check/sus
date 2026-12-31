import type { Address } from '@sus/core';
import { Box } from '@/components/box';
import { CopyButton } from '@/components/copy-button';
import { getSiteUrl } from '@/data/site';

function createEmbedCode(address: Address): string {
  const reportUrl = getSiteUrl(`/token/${address}`);
  const badgeUrl = getSiteUrl(`/badge/${address}`);

  return `<a href="${reportUrl}"><img src="${badgeUrl}" alt="SUS Checked" width="200" height="40"></a>`;
}

export function ProjectBadge({ address }: { address: Address }) {
  const embedCode = createEmbedCode(address);

  return (
    <Box title="SUS Checked badge">
      <p className="mb-4">
        Add the badge to your website. It always links to the full report.
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element -- The badge is an SVG endpoint. */}
      <img src={`/badge/${address}`} alt="SUS Checked" width={200} height={40} />
      <pre tabIndex={0} className="agate mt-4 mb-2 overflow-x-auto bg-paper p-3">
        <code className="font-mono">{embedCode}</code>
      </pre>
      <CopyButton value={embedCode} label="Copy embed code" />
    </Box>
  );
}
