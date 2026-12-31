import type { ClaimStatus, LarpVerdict, ScoreLabel, Severity } from '@sus/core';

/** Ink colors used for color blocks. Text always stays in the main ink. */
export type InkColor =
  'ink' | 'cyan' | 'magenta' | 'yellow' | 'navy' | 'green' | 'orange' | 'rust' | 'rule';

export const INK_FILLS: Record<InkColor, string> = {
  ink: 'bg-ink',
  cyan: 'bg-cyan',
  magenta: 'bg-magenta',
  yellow: 'bg-yellow',
  navy: 'bg-navy',
  green: 'bg-green',
  orange: 'bg-orange',
  rust: 'bg-rust',
  rule: 'bg-rule',
};

export const SCORE_COLORS: Record<ScoreLabel, InkColor> = {
  Clean: 'green',
  Caution: 'yellow',
  SUS: 'orange',
  'Very SUS': 'rust',
};

export const SEVERITY_COLORS: Record<Severity, InkColor> = {
  critical: 'rust',
  high: 'orange',
  medium: 'yellow',
  low: 'rule',
};

export const VERDICT_COLORS: Record<LarpVerdict, InkColor> = {
  REAL: 'green',
  PARTIAL: 'yellow',
  LARP: 'rust',
};

export const CLAIM_COLORS: Record<ClaimStatus, InkColor> = {
  proven: 'green',
  unproven: 'rule',
  contradicted: 'rust',
};
