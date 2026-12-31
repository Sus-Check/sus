'use client';

import type { Report } from '@sus/core';
import type { TokenReports } from '@/data/reports';
import { toAuditorFinding } from '@/data/submissions';
import { useSession } from '@/features/session/use-session';

const SYMBOL_LENGTH = 5;

/** Uses the name a project owner entered until the token has a public report. */
function getProjectIdentity(name: string | undefined): Partial<Report> {
  if (!name) {
    return {};
  }

  const symbol = name.replaceAll(/[^a-z0-9]/gi, '').slice(0, SYMBOL_LENGTH);
  return { name, symbol: symbol.toUpperCase() };
}

/** Combines the published report with scans, audits, and findings from this visit. */
export function useCurrentReport(reports: TokenReports) {
  const { address } = reports.current;
  const { requests, scannedAddresses, submissions } = useSession();

  const tokenRequests = requests.filter((request) => request.address === address);
  const hasDeepAudit = tokenRequests.some((request) => request.status === 'completed');
  const openRequest = tokenRequests.find((request) => request.status !== 'completed');
  const wasScanned = scannedAddresses.includes(address);
  const baseReport = hasDeepAudit ? reports.afterDeepAudit : reports.current;

  const approvedFindings = submissions
    .filter((item) => item.address === address && item.status === 'approved')
    .map(toAuditorFinding);

  const projectRequest = tokenRequests.find((request) => request.kind === 'project');

  const report: Report = {
    ...baseReport,
    ...(!reports.isPublished && getProjectIdentity(projectRequest?.tokenName)),
    staleReason: hasDeepAudit || wasScanned ? undefined : baseReport.staleReason,
    findings: [...baseReport.findings, ...approvedFindings],
  };

  return {
    report,
    openRequest,
    isPublished: reports.isPublished || wasScanned || hasDeepAudit,
  };
}
