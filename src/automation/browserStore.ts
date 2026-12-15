import { createMemoryStore, type LeadStore } from './store.ts';
import type { Lead } from './types.ts';

/** Same as the memory store, but saved to localStorage after every change. */
export function createBrowserStore(key = 'lead-inbox-autopilot:v1'): LeadStore {
  let saved: Lead[] = [];
  try {
    const raw = localStorage.getItem(key);
    if (raw) saved = JSON.parse(raw) as Lead[];
  } catch {
    // Storage blocked or corrupt: start empty, the demo still works in memory.
  }

  const memory = createMemoryStore(Array.isArray(saved) ? saved : []);
  const persist = () => {
    try {
      localStorage.setItem(key, JSON.stringify(memory.list()));
    } catch {
      // Ignore: private mode or full storage.
    }
  };

  return {
    list: memory.list,
    insert(input, receivedAt) {
      const lead = memory.insert(input, receivedAt);
      persist();
      return lead;
    },
    update(id, patch) {
      const lead = memory.update(id, patch);
      persist();
      return lead;
    },
    replaceAll(leads) {
      memory.replaceAll(leads);
      persist();
    },
  };
}
