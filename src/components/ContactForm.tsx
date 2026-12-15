import { useState, type FormEvent } from 'react';
import type { LeadInput } from '../ai/index.ts';
import { SAMPLE_MESSAGES } from '../data/sampleLeads.ts';
import { Icon } from './Icon.tsx';

interface Props {
  busy: boolean;
  error: string | null;
  onSubmit: (lead: LeadInput) => Promise<boolean>;
}

const SAMPLE_DOT: Record<string, string> = {
  Urgent: 'bg-red-500',
  Sales: 'bg-emerald-500',
  Support: 'bg-sky-500',
  Spam: 'bg-neutral-400',
};

export function ContactForm({ busy, error, onSubmit }: Props) {
  const [form, setForm] = useState<LeadInput>({ name: '', email: '', message: '' });
  const set = (key: keyof LeadInput) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (await onSubmit(form)) setForm({ name: '', email: '', message: '' });
  }

  return (
    <form id="try" onSubmit={submit} noValidate className="grid content-start gap-4 p-5 sm:p-7">
      <div>
        <p className="eyebrow">Step 1 · Send a lead</p>
        <h2 className="mt-1 text-2xl">Website contact form</h2>
      </div>

      <div>
        <p className="muted mb-2 text-sm">Pick a sample message, or write your own</p>
        <div className="grid grid-cols-2 gap-2">
          {SAMPLE_MESSAGES.map((s) => (
            <button
              key={s.kind}
              type="button"
              disabled={busy}
              onClick={() => setForm({ name: s.name, email: s.email, message: s.message })}
              className="btn-ghost justify-start gap-1.5 font-medium"
            >
              <span className={`size-2 rounded-full ${SAMPLE_DOT[s.kind]}`} />
              {s.kind}
              <span className="hidden sm:inline">example</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label htmlFor="name" className="grid gap-1.5 text-sm font-medium">
          Name
          <input id="name" className="field" placeholder="Maria Santos" value={form.name} onChange={(e) => set('name')(e.target.value)} />
        </label>
        <label htmlFor="email" className="grid gap-1.5 text-sm font-medium">
          Email
          <input
            id="email"
            type="email"
            className="field"
            placeholder="maria@example.com"
            value={form.email}
            onChange={(e) => set('email')(e.target.value)}
          />
        </label>
      </div>
      <label htmlFor="message" className="grid gap-1.5 text-sm font-medium">
        Message
        <textarea
          id="message"
          className="field min-h-32 resize-y"
          placeholder="Hi! I'd like a quote for…"
          value={form.message}
          onChange={(e) => set('message')(e.target.value)}
        />
      </label>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700 dark:bg-red-500/15 dark:text-red-300">
          {error}
        </p>
      )}

      <button id="send" type="submit" disabled={busy} className="btn-primary w-full text-base">
        <Icon name="send" className="size-4" />
        {busy ? 'Running automations…' : 'Send message'}
      </button>
    </form>
  );
}
