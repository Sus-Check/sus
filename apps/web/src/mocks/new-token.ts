import type { Address, Report } from '@sus/core';
import { createSampleReport } from './reports';

/** The result shown after a user scans an address that has no published report. */
export function createNewTokenReport(address: Address): Report {
  return createSampleReport({
    address,
    name: 'Salt Ledger',
    symbol: 'SALT',
    scannedAt: '2026-12-31T11:30:00Z',
    depth: 'quick',
    findings: ['singleOwner', 'changeableTax'],
    claims: [],
  });
}

/** The same token after a completed deep audit. */
export function createNewTokenDeepReport(address: Address): Report {
  return createSampleReport({
    address,
    name: 'Salt Ledger',
    symbol: 'SALT',
    scannedAt: '2026-12-31T11:45:00Z',
    depth: 'deep',
    findings: ['singleOwner', 'changeableTax', 'reentrancy', 'uncheckedTransfer'],
    claims: ['liveProven', 'openSourceUnproven'],
  });
}
