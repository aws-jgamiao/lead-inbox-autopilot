import type { LeadInput } from '../ai/index.ts';
import type { Lead } from './types.ts';

/**
 * Where leads are saved. The demo keeps them in the browser (localStorage);
 * a production version implements the same interface with Supabase.
 */
export interface LeadStore {
  list(): Lead[];
  insert(input: LeadInput, receivedAt: Date): Lead;
  update(id: number, patch: Partial<Omit<Lead, 'id'>>): Lead;
  replaceAll(leads: Lead[]): void;
}

/** Keeps leads in memory. Used in tests, and as a fallback when storage is blocked. */
export function createMemoryStore(initial: Lead[] = []): LeadStore {
  let leads = [...initial];
  const nextId = () => leads.reduce((max, l) => Math.max(max, l.id), 1000) + 1;

  return {
    list: () => [...leads],
    insert(input, receivedAt) {
      const lead: Lead = {
        id: nextId(),
        name: input.name.trim(),
        email: input.email.trim(),
        message: input.message.trim(),
        receivedAt: receivedAt.toISOString(),
        status: 'new',
        triage: null,
      };
      leads = [...leads, lead];
      return lead;
    },
    update(id, patch) {
      const current = leads.find((l) => l.id === id);
      if (!current) throw new Error(`Lead #${id} not found`);
      const updated = { ...current, ...patch };
      leads = leads.map((l) => (l.id === id ? updated : l));
      return updated;
    },
    replaceAll(next) {
      leads = [...next];
    },
  };
}
