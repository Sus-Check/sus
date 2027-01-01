import type { Finding, Report, Severity } from './report.ts';
import { calculateScore, getScoreLabel, type ScoreLabel } from './score.ts';
import { getLarpVerdict } from './verdict.ts';

const SEVERITY_ORDER: readonly Severity[] = ['critical', 'high', 'medium', 'low'];
const REASON_COUNT = 3;

const OPENINGS: Record<ScoreLabel, string> = {
  Clean: 'Low suspicion, but not a guarantee',
  Caution: 'Be careful',
  SUS: 'Suspicious',
  'Very SUS': 'Very suspicious',
};

const LARP_RESULT = "at least half of the project's checked claims are contradicted";

type SummarySource = Pick<Report, 'findings' | 'claims' | 'staleReason'>;

export interface ReportSummary {
  /** The conclusion in plain words. It never calls a contract safe. */
  sentence: string;
  /** The most severe findings, worst first. */
  reasons: Finding[];
}

export function sortBySeverity(findings: readonly Finding[]): Finding[] {
  return SEVERITY_ORDER.flatMap((severity) =>
    findings.filter((finding) => finding.severity === severity),
  );
}

/** Lets a title run on inside a sentence. Names such as "ERC20" keep their capitals. */
function continueSentence(title: string): string {
  const startsWithName = /^[A-Z][A-Z0-9]/.test(title);
  return startsWithName ? title : title.charAt(0).toLowerCase() + title.slice(1);
}

function describeFinding(source: SummarySource, finding: Finding): string {
  const label = getScoreLabel(calculateScore(source));
  const opening = source.staleReason
    ? `Out of date, last rated ${label}`
    : OPENINGS[label];
  const larpResult = isLarp(source) ? `, and ${LARP_RESULT}` : '';

  return `${opening}: ${continueSentence(finding.title)}${larpResult}.`;
}

function describeNoFindings(source: SummarySource): string {
  const opening = source.staleReason ? 'Out of date. The last scan' : 'These checks';
  const result = isLarp(source)
    ? `found no problem in the contract, but ${LARP_RESULT}. This is not a guarantee.`
    : 'found no problem, but this is not a guarantee.';

  return `${opening} ${result}`;
}

function isLarp({ claims }: SummarySource): boolean {
  return getLarpVerdict(claims) === 'LARP';
}

/** Answers what a report means, from its score, larp verdict, and findings. */
export function summarizeReport(source: SummarySource): ReportSummary {
  const reasons = sortBySeverity(source.findings).slice(0, REASON_COUNT);
  const [worst] = reasons;

  return {
    sentence: worst ? describeFinding(source, worst) : describeNoFindings(source),
    reasons,
  };
}
