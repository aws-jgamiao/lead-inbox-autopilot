import { useEffect, useState } from 'react';
import { triageLead, type LeadInput } from './ai/index.ts';
import { buildTeamMessage, type TeamMessage } from './automation/notify.ts';
import { runPipeline, ValidationError, type StepEvent, type StepId } from './automation/pipeline.ts';
import { buildSeedLeads } from './automation/seed.ts';
import { createBrowserStore } from './automation/browserStore.ts';
import type { Lead } from './automation/types.ts';
import { ContactForm } from './components/ContactForm.tsx';
import { DigestPanel } from './components/DigestPanel.tsx';
import { HowItWorks } from './components/HowItWorks.tsx';
import { Inbox } from './components/Inbox.tsx';
import { Outputs } from './components/Outputs.tsx';
import { RunPanel } from './components/RunPanel.tsx';
import { REPO_URL } from './components/format.ts';

// How long each step pauses so people can watch it happen.
const STEP_PAUSE: Record<StepId, number> = { receive: 350, save: 600, label: 1100, draft: 700, notify: 500 };
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function App() {
  const [store] = useState(() => createBrowserStore());
  const [leads, setLeads] = useState<Lead[]>(() => store.list());
  const [events, setEvents] = useState<Partial<Record<StepId, StepEvent>>>({});
  const [current, setCurrent] = useState<Lead | null>(null);
  const [message, setMessage] = useState<TeamMessage | null>(null);
  const [totalMs, setTotalMs] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function seed() {
    store.replaceAll(await buildSeedLeads(new Date()));
    setLeads(store.list());
  }

  // Fill the inbox with sample leads the first time someone opens the demo.
  useEffect(() => {
    if (store.list().length > 0) return;
    let cancelled = false;
    buildSeedLeads(new Date()).then((seeded) => {
      if (cancelled) return;
      store.replaceAll(seeded);
      setLeads(store.list());
    });
    return () => {
      cancelled = true;
    };
  }, [store]);

  async function handleSubmit(input: LeadInput): Promise<boolean> {
    setBusy(true);
    setError(null);
    setEvents({});
    setCurrent(null);
    setMessage(null);
    setTotalMs(null);
    const started = performance.now();

    try {
      const lead = await runPipeline(input, {
        store,
        // The browser never holds an API key, so the live demo always uses the rules.
        triage: (l) => triageLead(l),
        notify: async (m) => setMessage(m),
        pause: (step) => sleep(reducedMotion() ? 60 : STEP_PAUSE[step]),
        onEvent: (e) => {
          setEvents((prev) => ({ ...prev, [e.step]: e }));
          if (e.lead) setCurrent(e.lead);
          setLeads(store.list());
        },
      });
      setCurrent(lead);
      setMessage(buildTeamMessage(lead));
      setTotalMs(Math.round(performance.now() - started));
      return true;
    } catch (err) {
      setEvents({});
      setError(err instanceof ValidationError ? err.message : 'Something went wrong. Please try again.');
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function reset() {
    setEvents({});
    setCurrent(null);
    setMessage(null);
    setTotalMs(null);
    await seed();
  }

  return (
    <main>
      <header className="px-[max(5vw,16px)] pt-[clamp(28px,4vw,56px)] pb-5">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <h1 className="text-[clamp(32px,5vw,52px)]">Lead Inbox Autopilot</h1>
            <p className="mt-2 max-w-[62ch] text-neutral-600 dark:text-neutral-400">
              A contact-form message comes in. Five automations save it, label it, draft a reply, ping the team and roll
              it into a daily summary, with nobody touching it.
            </p>
          </div>
          <div className="text-[13px] text-neutral-600 dark:text-neutral-400">
            Demo with sample leads · AI off, rules on ·{' '}
            <a className="underline" href={REPO_URL}>
              Code
            </a>
          </div>
        </div>
      </header>

      <section className="grid border-y-[1.5px] border-neutral-950 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] dark:border-neutral-100">
        <ContactForm busy={busy} error={error} onSubmit={handleSubmit} />
        <RunPanel events={events} lead={current} totalMs={totalMs} />
      </section>

      <Outputs lead={current?.triage ? current : null} message={message} />
      <Inbox leads={leads} highlightId={current?.id ?? null} onReset={reset} busy={busy} />
      <DigestPanel leads={leads} />
      <HowItWorks />
    </main>
  );
}
