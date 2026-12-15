import { describe, expect, test } from 'vitest';
import { triageLead } from '../ai/index.ts';
import { buildDigest } from './digest.ts';
import { buildTeamMessage } from './notify.ts';
import { runPipeline, STEPS, ValidationError, type StepEvent } from './pipeline.ts';
import { buildSeedLeads } from './seed.ts';
import { createMemoryStore } from './store.ts';
import type { TeamMessage } from './notify.ts';

function setup() {
  const store = createMemoryStore();
  const events: StepEvent[] = [];
  const sent: TeamMessage[] = [];
  const deps = {
    store,
    triage: (input: Parameters<typeof triageLead>[0]) => triageLead(input),
    notify: async (m: TeamMessage) => {
      sent.push(m);
    },
    onEvent: (e: StepEvent) => events.push(e),
  };
  return { store, events, sent, deps };
}

describe('pipeline', () => {
  test('runs every step in order, saves the lead and notifies the team', async () => {
    const { store, events, sent, deps } = setup();
    const lead = await runPipeline(
      { name: 'Maria Santos', email: 'maria@example.com', message: 'Our site is down, please help ASAP' },
      deps,
    );

    const finished = events.filter((e) => e.status !== 'running').map((e) => e.step);
    expect(finished).toEqual(STEPS.map((s) => s.id));
    expect(lead.status).toBe('notified');
    expect(lead.triage?.label).toBe('urgent');
    expect(store.list()).toHaveLength(1);
    expect(sent).toHaveLength(1);
    expect(sent[0].mentionOnCall).toBe(true);
  });

  test('spam is archived with no reply and no team message', async () => {
    const { events, sent, deps } = setup();
    const lead = await runPipeline(
      { name: 'SEO Pro', email: 'promo@seo.example', message: 'Guaranteed rank #1, buy backlinks, click here' },
      deps,
    );
    expect(lead.status).toBe('archived');
    expect(lead.triage?.reply).toBeNull();
    expect(sent).toHaveLength(0);
    expect(events.filter((e) => e.status === 'skipped').map((e) => e.step)).toEqual(['draft', 'notify']);
  });

  test('rejects a bad email before anything is saved', async () => {
    const { store, deps } = setup();
    await expect(
      runPipeline({ name: 'A', email: 'not-an-email', message: 'Hello there friend' }, deps),
    ).rejects.toBeInstanceOf(ValidationError);
    expect(store.list()).toHaveLength(0);
  });
});

describe('team message', () => {
  test('includes the label, sender and message', async () => {
    const [lead] = await buildSeedLeads(new Date('2026-12-15T00:00:00Z'));
    const message = buildTeamMessage(lead);
    expect(message?.text).toContain('Paolo Cruz');
    expect(message?.text).toContain('New Sales lead');
  });
});

describe('daily digest', () => {
  const now = new Date('2026-12-15T00:00:00Z');

  test('counts the last 24 hours by label', async () => {
    const leads = await buildSeedLeads(now);
    const digest = buildDigest(leads, now);
    expect(digest.total).toBe(4);
    expect(digest.counts).toEqual({ urgent: 1, sales: 1, support: 1, spam: 1 });
    expect(digest.needsAttention).toEqual(['Ben Ocampo']);
    expect(digest.draftsWaiting).toBe(3);
    expect(digest.subject).toBe('4 new leads, 1 urgent');
  });

  test('ignores leads older than a day', async () => {
    const leads = await buildSeedLeads(new Date('2026-12-10T00:00:00Z'));
    expect(buildDigest(leads, now).total).toBe(0);
  });
});
