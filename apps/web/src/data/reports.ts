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
import { getApiBaseUrl } from './api';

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

interface ApiLeaderboardItem {
  address: Address;
  name: string;
  symbol: string;
  score: number;
  larpVerdict: LarpVerdict | null;
  scannedAt: string;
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

function emptyReport(address: Address): Report {
  return {
    address,
    name: 'Unscanned token',
    symbol: 'UNKNOWN',
    scannedAt: '',
    depth: 'quick',
    facts: [],
    findings: [],
    claims: [],
    history: [],
  };
}

/** Returns published reports, newest first. */
export async function listTokens(): Promise<TokenSummary[]> {
  const apiUrl = getApiBaseUrl();
  if (!apiUrl) {
    return PUBLISHED_REPORTS.map(summarizeReport);
  }

  const response = await fetch(`${apiUrl}/leaderboard?limit=50&sort=sus`, {
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new Error(`API leaderboard request failed (${response.status}).`);
  }

  const payload = (await response.json()) as { items: ApiLeaderboardItem[] };
  return payload.items.map((item) => ({
    address: item.address,
    name: item.name,
    symbol: item.symbol,
    scannedAt: item.scannedAt,
    score: item.score,
    verdict: item.larpVerdict,
    findingCount: 0,
  }));
}

export async function getTokenReports(input: string): Promise<TokenReports | null> {
  const address = parseAddress(input);

  if (!address) {
    return null;
  }

  const apiUrl = getApiBaseUrl();
  if (apiUrl) {
    const response = await fetch(`${apiUrl}/reports/${address}`, {
      cache: 'no-store',
    });

    if (response.status === 404) {
      const empty = emptyReport(address);
      return { isPublished: false, current: empty, afterDeepAudit: empty };
    }

    if (!response.ok) {
      throw new Error(`API report request failed (${response.status}).`);
    }

    const report = (await response.json()) as Report;
    return { isPublished: true, current: report, afterDeepAudit: report };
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
