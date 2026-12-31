'use client';

import type { ReactNode } from 'react';
import { Box } from '@/components/box';
import { formatTokenAmount } from '@/components/format';
import { TextLink } from '@/components/text-link';
import { NETWORK_FEE, PRICES } from '@/data/pricing';
import { Halftone } from '@/features/halftone/halftone';
import { usePress } from '@/features/press/press-provider';

/** Small notices about the service, in the style of newspaper adverts. */
export function ClassifiedBox() {
  const { runPress, openPressView } = usePress();

  return (
    <Box title="Classified">
      <div className="agate grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
        <Halftone scene="bell" color="yellow" className="aspect-[90/26] sm:col-span-2" />
        <Notice title="Auditors wanted">
          {formatTokenAmount(PRICES.findingBounty)} for each approved finding.{' '}
          <TextLink href="/submit">Submit one</TextLink>
        </Notice>
        <Notice title="Free scans">
          Every contract on Robinhood Chain. No wallet needed.
        </Notice>
        <Notice title="Badges">
          For projects with a report. The badge always links to the full result.{' '}
          <TextLink href="/project-audit">Audit your project</TextLink>
        </Notice>
        <Notice title="Not for sale">Scores. A payment never changes one.</Notice>
        <Notice title="Network fee">About {NETWORK_FEE} for each payment.</Notice>
        <Notice title="Press run">
          This page came off the press as you arrived.{' '}
          <NoticeButton onClick={runPress}>Run it again</NoticeButton> or{' '}
          <NoticeButton onClick={openPressView}>see every page</NoticeButton>.
        </Notice>
      </div>
    </Box>
  );
}

function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <p className="border-rule lg:border-l lg:pl-4">
      <b className="uppercase">{title}.</b> {children}
    </p>
  );
}

interface NoticeButtonProps {
  onClick: () => void;
  children: ReactNode;
}

function NoticeButton({ onClick, children }: NoticeButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-link underline underline-offset-2"
    >
      {children}
    </button>
  );
}
