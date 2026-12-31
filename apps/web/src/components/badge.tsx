import type { ClaimStatus, LarpVerdict, Severity } from '@sus/core';
import type { ReactNode } from 'react';
import { classNames } from './class-names';
import {
  CLAIM_COLORS,
  INK_FILLS,
  SEVERITY_COLORS,
  VERDICT_COLORS,
  type InkColor,
} from './tone';

interface PlateTagProps {
  color: InkColor;
  children: ReactNode;
}

/** A block of printing ink beside a short label. */
export function PlateTag({ color, children }: PlateTagProps) {
  return (
    <span className="label inline-flex items-center gap-2 whitespace-nowrap">
      <span
        aria-hidden
        className={classNames('h-2.5 w-4 shrink-0 sm:w-7', INK_FILLS[color])}
      />
      {children}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  return <PlateTag color={SEVERITY_COLORS[severity]}>{severity}</PlateTag>;
}

export function ClaimBadge({ status }: { status: ClaimStatus }) {
  return <PlateTag color={CLAIM_COLORS[status]}>{status}</PlateTag>;
}

export function VerdictBadge({ verdict }: { verdict: LarpVerdict | null }) {
  if (!verdict) {
    return <span className="agate text-soft">Not checked</span>;
  }

  return <PlateTag color={VERDICT_COLORS[verdict]}>{verdict}</PlateTag>;
}
