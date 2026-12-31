import {
  calculateScore,
  getLarpVerdict,
  parseAddress,
  type Address,
  type LarpVerdict,
  type Report,
} from '@sus/core';
import { createNewTokenDeepReport, createNewTokenReport } from '@/mocks/new-token';
import { PUBLISHED_REPORTS } from '@/mocks/reports';

export interface TokenSummary {
  address: Address;
  name: string;
  symbol: string;
  scannedAt: string;
  score: number;
  verdict: LarpVerdict | null;
  findingCount: number;
}

export interface TokenReports {
  /** False until someone scans the address. */
  isPublished: boolean;
  current: Report;
  afterDeepAudit: Report;
}

function summarizeReport(report: Report): TokenSummary {
  return {
    address: report.address,
    name: report.name,
    symbol: report.symbol,
    scannedAt: report.scannedAt,
    score: calculateScore(report),
    verdict: getLarpVerdict(report.claims),
    findingCount: report.findings.length,
  };
}

/** Returns published reports, newest first. */
export async function listTokens(): Promise<TokenSummary[]> {
  return PUBLISHED_REPORTS.map(summarizeReport);
}

export async function getTokenReports(input: string): Promise<TokenReports | null> {
  const address = parseAddress(input);

  if (!address) {
    return null;
  }

  const published = PUBLISHED_REPORTS.find((report) => report.address === address);

  if (published) {
    return { isPublished: true, current: published, afterDeepAudit: published };
  }

  return {
    isPublished: false,
    current: createNewTokenReport(address),
    afterDeepAudit: createNewTokenDeepReport(address),
  };
}
