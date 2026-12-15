import { useState, type FormEvent } from 'react';
import type { LeadInput } from '../ai/index.ts';
import { SAMPLE_MESSAGES } from '../data/sampleLeads.ts';
import { btn } from './format.ts';

interface Props {
  busy: boolean;
  error: string | null;
  onSubmit: (lead: LeadInput) => Promise<boolean>;
}

const field =
  'min-h-11 w-full rounded-[10px] border-[1.5px] border-neutral-200 bg-white px-3 py-2.5 text-base dark:border-neutral-800 dark:bg-neutral-900';

export function ContactForm({ busy, error, onSubmit }: Props) {
  const [form, setForm] = useState<LeadInput>({ name: '', email: '', message: '' });
  const set = (key: keyof LeadInput) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (await onSubmit(form)) setForm({ name: '', email: '', message: '' });
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="grid content-start gap-3.5 p-[clamp(20px,3vw,40px)] pl-[max(5vw,16px)]"
    >
      <h2 className="text-2xl">Website contact form</h2>

      <div>
        <p className="mb-1.5 text-[13px] text-neutral-600 dark:text-neutral-400">
          Try a sample message, or write your own
        </p>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_MESSAGES.map((s) => (
            <button
              key={s.kind}
              type="button"
              disabled={busy}
              onClick={() => setForm({ name: s.name, email: s.email, message: s.message })}
              className={`${btn} border-neutral-200 text-sm font-medium hover:border-neutral-950 dark:border-neutral-800 dark:hover:border-neutral-100`}
            >
              {s.kind} example
            </button>
          ))}
        </div>
      </div>

      <label htmlFor="name" className="grid gap-1.5 text-sm font-semibold">
        Name
        <input id="name" className={field} value={form.name} onChange={(e) => set('name')(e.target.value)} />
      </label>
      <label htmlFor="email" className="grid gap-1.5 text-sm font-semibold">
        Email
        <input
          id="email"
          type="email"
          className={field}
          value={form.email}
          onChange={(e) => set('email')(e.target.value)}
        />
      </label>
      <label htmlFor="message" className="grid gap-1.5 text-sm font-semibold">
        Message
        <textarea
          id="message"
          className={`${field} min-h-28 resize-y`}
          value={form.message}
          onChange={(e) => set('message')(e.target.value)}
        />
      </label>

      {error && (
        <p role="alert" className="text-sm font-semibold text-red-700 dark:text-red-400">
          {error}
        </p>
      )}

      <button
        id="send"
        type="submit"
        disabled={busy}
        className={`${btn} w-full border-neutral-950 bg-neutral-950 text-[17px] text-white dark:border-white dark:bg-white dark:text-neutral-950`}
      >
        {busy ? 'Running automations…' : 'Send message'}
      </button>
    </form>
  );
}
