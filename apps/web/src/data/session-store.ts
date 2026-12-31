import type { Address } from '@sus/core';
import type { AuditRequest } from './requests';
import type { Submission } from './submissions';
import type { Wallet } from './wallet';

export interface SessionState {
  wallet: Wallet | null;
  hasSpendingApproval: boolean;
  requests: AuditRequest[];
  submissions: Submission[];
  scannedAddresses: Address[];
}

const STORAGE_KEY = 'sus-check-session';

export const EMPTY_SESSION: SessionState = {
  wallet: null,
  hasSpendingApproval: false,
  requests: [],
  submissions: [],
  scannedAddresses: [],
};

const listeners = new Set<() => void>();
let currentState: SessionState | null = null;

function readStoredState(): SessionState {
  const stored = window.sessionStorage.getItem(STORAGE_KEY);

  if (!stored) {
    return EMPTY_SESSION;
  }

  try {
    return { ...EMPTY_SESSION, ...JSON.parse(stored) };
  } catch {
    return EMPTY_SESSION;
  }
}

/** Browser state for this visit. It survives a reload and clears with the tab. */
export const sessionStore = {
  getState(): SessionState {
    currentState ??= readStoredState();
    return currentState;
  },

  update(change: (state: SessionState) => Partial<SessionState>): void {
    const state = sessionStore.getState();
    currentState = { ...state, ...change(state) };
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(currentState));
    listeners.forEach((listener) => listener());
  },

  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
