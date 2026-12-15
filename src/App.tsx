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
import { Icon } from './components/Icon.tsx';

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
    <main className="pb-4">
      <nav className="container-page flex items-center justify-between py-5">
        <a href="#top" className="flex items-center gap-2.5 font-display text-[17px] font-bold">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="size-8" />
          Lead Inbox Autopilot
        </a>
        <a href={REPO_URL} className="btn-ghost">
          <Icon name="code" className="size-4" />
          <span className="hidden sm:inline">View code</span>
        </a>
      </nav>

      <header id="top" className="container-page pt-6 pb-10 sm:pt-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium dark:border-line-dark dark:bg-card-dark">
          <span className="size-1.5 rounded-full bg-brand" />
          Portfolio demo · sample data · AI off, keyword rules on
        </span>
        <h1 className="mt-5 max-w-3xl text-[clamp(36px,6vw,60px)]">
          Every lead saved, labelled and answered <span className="text-brand">automatically</span>
        </h1>
        <p className="muted mt-4 max-w-2xl text-lg">
          Send a contact-form message and watch five automations handle it: save it, label it, draft a reply, notify
          the team, then roll it into a daily summary.
        </p>
      </header>

      <section className="container-page">
        <div className="card grid overflow-hidden lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <ContactForm busy={busy} error={error} onSubmit={handleSubmit} />
          <RunPanel events={events} lead={current} totalMs={totalMs} />
        </div>
      </section>

      <Outputs lead={current?.triage ? current : null} message={message} />
      <Inbox leads={leads} highlightId={current?.id ?? null} onReset={reset} busy={busy} />
      <DigestPanel leads={leads} />
      <HowItWorks />
    </main>
  );
}
