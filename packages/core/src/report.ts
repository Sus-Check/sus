import type { Address, TransactionHash } from './address.ts';
import type { AuditDepth, CheckId } from './checks.ts';

export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type ClaimStatus = 'proven' | 'unproven' | 'contradicted';
export type FindingSource = 'scan' | 'auditor';

export type Evidence =
  | { kind: 'code'; file: string; line: number; snippet: string }
  | { kind: 'transaction'; hash: TransactionHash; description: string }
  | { kind: 'note'; description: string };

export interface Finding {
  id: string;
  checkId: CheckId;
  severity: Severity;
  title: string;
  explanation: string;
  evidence: Evidence;
  source: FindingSource;
}

export interface Claim {
  id: string;
  statement: string;
  status: ClaimStatus;
  explanation: string;
}

export interface ContractFact {
  label: string;
  value: string;
}

export interface HistoryEvent {
  date: string;
  description: string;
  hash?: TransactionHash;
}

export interface Report {
  address: Address;
  name: string;
  symbol: string;
  scannedAt: string;
  depth: AuditDepth;
  staleReason?: string;
  facts: ContractFact[];
  findings: Finding[];
  claims: Claim[];
  history: HistoryEvent[];
}
