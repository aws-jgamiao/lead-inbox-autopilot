import { triageLead, type AiConfig } from '../ai/index.ts';
import { SEED_LEADS } from '../data/sampleLeads.ts';
import { createMemoryStore } from './store.ts';
import type { Lead } from './types.ts';

/** Builds the sample inbox: seed leads received a few hours before `now`, already triaged. */
export async function buildSeedLeads(now: Date = new Date(), config?: AiConfig): Promise<Lead[]> {
  const store = createMemoryStore();
  for (const seed of SEED_LEADS) {
    const lead = store.insert(seed, new Date(now.getTime() - seed.minutesAgo * 60_000));
    const triage = await triageLead(seed, { config });
    store.update(lead.id, {
      triage,
      status: triage.label === 'spam' ? 'archived' : 'notified',
    });
  }
  return store.list();
}
