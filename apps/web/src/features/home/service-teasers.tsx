import { CHECKS } from '@sus/core';
import type { ReactNode } from 'react';
import { formatTokenAmount } from '@/components/format';

import { SectionHeading, type HeadingStyle } from '@/components/section-heading';
import { JumpLink } from '@/components/text-link';
import type { InkColor } from '@/components/tone';
import { getLanePrice, PRICES } from '@/data/pricing';
import { Halftone } from '@/features/halftone/halftone';
import type { SceneName } from '@/features/halftone/scenes';

interface Teaser {
  name: string;
  tag: string;
  headingStyle: HeadingStyle;
  color: InkColor;
  picture: { scene: SceneName; color: InkColor };
  headline: string;
  text: ReactNode;
  action: string;
  href: string;
}

const TEASERS: Teaser[] = [
  {
    name: 'Queue',
    tag: 'Page 3',
    headingStyle: 'outline',
    color: 'magenta',
    picture: { scene: 'audit', color: 'yellow' },
    headline: 'Have every line read',
    text: `A deep audit runs all ${CHECKS.length} checks and tests the project's claims. It costs ${formatTokenAmount(getLanePrice('standard'))}.`,
    action: 'Request a deep audit',
    href: '/request',
  },
  {
    name: 'Bounties',
    tag: 'Page 5',
    headingStyle: 'slab',
    color: 'cyan',
    picture: { scene: 'finding', color: 'cyan' },
    headline: 'Find what the scan missed',
    text: `An approved finding earns ${formatTokenAmount(PRICES.findingBounty)}. Bring the code line or transaction that proves it.`,
    action: 'Submit a finding',
    href: '/submit',
  },
  {
    name: 'Projects',
    tag: 'Page 6',
    headingStyle: 'leaded',
    color: 'green',
    picture: { scene: 'stamp', color: 'green' },
    headline: 'Show your own report',
    text: 'Pay for an audit of your contract and get a badge that links to the result, whatever the score.',
    action: 'Audit your project',
    href: '/project-audit',
  },
];

export function ServiceTeasers() {
  return (
    <div className="grid gap-y-10 md:grid-cols-3 md:divide-x md:divide-rule">
      {TEASERS.map((teaser) => (
        <article key={teaser.href} className="md:px-5 md:first:pl-0 md:last:pr-0">
          <SectionHeading
            title={teaser.name}
            tag={teaser.tag}
            color={teaser.color}
            style={teaser.headingStyle}
          />
          <Halftone {...teaser.picture} className="my-4 aspect-[64/26]" />
          <h2
            data-print="headline"
            className="headline registers mb-3 text-4xl lg:text-5xl"
          >
            {teaser.headline}
          </h2>
          <p data-print="text" className="mb-3">
            {teaser.text}
          </p>
          <JumpLink href={teaser.href}>{teaser.action}</JumpLink>
        </article>
      ))}
    </div>
  );
}
