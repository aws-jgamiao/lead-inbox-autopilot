import type { LeadInput, Triage } from '../ai/index.ts';

/** A lead as it's stored in the database. */
export interface Lead extends LeadInput {
  id: number;
  /** ISO timestamp */
  receivedAt: string;
  status: 'new' | 'triaged' | 'notified' | 'archived';
  triage: Triage | null;
}
