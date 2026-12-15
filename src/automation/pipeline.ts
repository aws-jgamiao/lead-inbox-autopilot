import type { LeadInput, Triage } from '../ai/index.ts';
import { buildTeamMessage, type TeamMessage } from './notify.ts';
import type { LeadStore } from './store.ts';
import type { Lead } from './types.ts';

/** The automation steps every lead goes through, in order. */
export const STEPS = [
  { id: 'receive', title: 'Message received' },
  { id: 'save', title: 'Saved to database' },
  { id: 'label', title: 'Labelled' },
  { id: 'draft', title: 'Reply drafted' },
  { id: 'notify', title: 'Team notified' },
] as const;

export type StepId = (typeof STEPS)[number]['id'];

export interface StepEvent {
  step: StepId;
  status: 'running' | 'done' | 'skipped';
  detail?: string;
  ms?: number;
  lead?: Lead;
}

export interface PipelineDeps {
  store: LeadStore;
  triage: (input: LeadInput) => Promise<Triage>;
  /** Sends the team message (webhook in production, a preview in the demo). */
  notify: (message: TeamMessage, lead: Lead) => Promise<void>;
  onEvent?: (event: StepEvent) => void;
  /** Optional pause per step, so the demo is watchable. */
  pause?: (step: StepId) => Promise<void>;
  now?: () => Date;
}

export class ValidationError extends Error {}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLead(input: LeadInput): LeadInput {
  const name = input.name?.trim() ?? '';
  const email = input.email?.trim() ?? '';
  const message = input.message?.trim() ?? '';
  if (!name) throw new ValidationError('Please add a name.');
  if (!EMAIL.test(email)) throw new ValidationError('Please add a valid email address.');
  if (message.length < 5) throw new ValidationError('The message is too short.');
  if (message.length > 2000) throw new ValidationError('Please keep the message under 2,000 characters.');
  return { name, email, message };
}

/** Runs one lead through every step and returns the final saved lead. */
export async function runPipeline(input: LeadInput, deps: PipelineDeps): Promise<Lead> {
  const { store, triage, notify, onEvent = () => {}, pause, now = () => new Date() } = deps;

  async function step<T>(id: StepId, work: () => Promise<{ value: T; detail: string; skipped?: boolean; lead?: Lead }>) {
    onEvent({ step: id, status: 'running' });
    const started = performance.now();
    if (pause) await pause(id);
    const result = await work();
    onEvent({
      step: id,
      status: result.skipped ? 'skipped' : 'done',
      detail: result.detail,
      ms: Math.round(performance.now() - started),
      lead: result.lead,
    });
    return result.value;
  }

  const clean = await step('receive', async () => {
    const value = validateLead(input);
    return { value, detail: `Form submitted by ${value.email}` };
  });

  let lead = await step('save', async () => {
    const saved = store.insert(clean, now());
    return { value: saved, detail: `Inserted lead #${saved.id}`, lead: saved };
  });

  lead = await step('label', async () => {
    const result = await triage(clean);
    const updated = store.update(lead.id, { triage: result, status: 'triaged' });
    const how = result.source === 'ai' ? 'AI' : 'rules';
    return {
      value: updated,
      detail: `${result.label} · ${Math.round(result.confidence * 100)}% confident · via ${how}`,
      lead: updated,
    };
  });

  await step('draft', async () => {
    const reply = lead.triage?.reply;
    return reply
      ? { value: null, detail: 'Draft saved, waiting for approval', lead }
      : { value: null, detail: 'Skipped: spam gets no reply', skipped: true, lead };
  });

  lead = await step('notify', async () => {
    const message = buildTeamMessage(lead);
    if (!message) {
      const archived = store.update(lead.id, { status: 'archived' });
      return { value: archived, detail: 'Archived quietly, no ping', skipped: true, lead: archived };
    }
    await notify(message, lead);
    const notified = store.update(lead.id, { status: 'notified' });
    const extra = message.mentionOnCall ? ' and @mentioned on-call' : '';
    return { value: notified, detail: `Posted to ${message.channel}${extra}`, lead: notified };
  });

  return lead;
}
