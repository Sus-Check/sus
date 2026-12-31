import type { Finding, Report, Severity } from './report.ts';
import { getLarpVerdict, type LarpVerdict } from './verdict.ts';

export type ScoreLabel = 'Clean' | 'Caution' | 'SUS' | 'Very SUS';

export interface ScoreBand {
  label: ScoreLabel;
  min: number;
  max: number;
}

export const MAX_SCORE = 100;

export const SCORE_BANDS: readonly ScoreBand[] = [
  { label: 'Clean', min: 0, max: 20 },
  { label: 'Caution', min: 21, max: 50 },
  { label: 'SUS', min: 51, max: 80 },
  { label: 'Very SUS', min: 81, max: 100 },
];

export const SEVERITY_POINTS: Record<Severity, number> = {
  critical: 40,
  high: 20,
  medium: 8,
  low: 3,
};

export const VERDICT_POINTS: Record<LarpVerdict, number> = {
  REAL: 0,
  PARTIAL: 8,
  LARP: 20,
};

function sumFindingPoints(findings: Finding[]): number {
  return findings.reduce((total, item) => total + SEVERITY_POINTS[item.severity], 0);
}

export function calculateScore(report: Pick<Report, 'findings' | 'claims'>): number {
  const verdict = getLarpVerdict(report.claims);
  const verdictPoints = verdict ? VERDICT_POINTS[verdict] : 0;
  const total = sumFindingPoints(report.findings) + verdictPoints;

  return Math.min(total, MAX_SCORE);
}

export function getScoreLabel(score: number): ScoreLabel {
  const band = SCORE_BANDS.find((item) => score <= item.max);

  if (!band || score < 0) {
    throw new Error(`Score must be between 0 and ${MAX_SCORE}, received ${score}.`);
  }

  return band.label;
}
