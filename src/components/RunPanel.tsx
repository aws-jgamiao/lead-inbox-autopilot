import { STEPS, type StepEvent, type StepId } from '../automation/pipeline.ts';
import type { Lead } from '../automation/types.ts';
import { Icon, type IconName } from './Icon.tsx';

const STEP_ICON: Record<StepId, IconName> = {
  receive: 'inbox',
  save: 'database',
  label: 'tag',
  draft: 'pen',
  notify: 'bell',
};

interface Props {
  events: Partial<Record<StepId, StepEvent>>;
  lead: Lead | null;
  totalMs: number | null;
}

export function RunPanel({ events, lead, totalMs }: Props) {
  const running = Object.values(events).some((e) => e?.status === 'running');
  const finished = STEPS.filter((s) => {
    const st = events[s.id]?.status;
    return st === 'done' || st === 'skipped';
  }).length;
  const progress = (finished / STEPS.length) * 100;

  const status = !lead
    ? Object.keys(events).length
      ? 'Starting…'
      : 'Waiting for a message'
    : running
      ? `Lead #${lead.id} · running`
      : `Lead #${lead.id} · done in ${((totalMs ?? 0) / 1000).toFixed(1)} s, no clicks`;

  return (
    <div
      aria-live="polite"
      className="relative overflow-hidden rounded-b-2xl bg-gradient-to-br from-mint-soft to-mint p-5 text-neutral-900 sm:p-7 lg:rounded-l-none lg:rounded-r-2xl dark:from-[#0f241a] dark:to-[#0b1a13] dark:text-neutral-100"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="eyebrow text-brand-dark">Step 2 · Watch it run</p>
          <h2 className="mt-1 text-2xl">Automation run</h2>
        </div>
        <span
          id="run-status"
          className="rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-neutral-700 dark:bg-white/10 dark:text-neutral-200"
        >
          {status}
        </span>
      </div>

      <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/60 dark:bg-white/10">
        <div className="h-full rounded-full bg-brand transition-[width] duration-500" style={{ width: `${progress}%` }} />
      </div>

      <ol className="relative mt-6 grid gap-3">
        {STEPS.map((step, i) => {
          const e = events[step.id];
          const state = e?.status ?? 'waiting';
          const last = i === STEPS.length - 1;
          return (
            <li key={step.id} data-step={step.id} data-state={state} className="relative grid grid-cols-[44px_minmax(0,1fr)] gap-3">
              {!last && (
                <span
                  aria-hidden
                  className={`absolute left-[21px] top-11 -bottom-3 w-0.5 ${
                    state === 'done' || state === 'skipped' ? 'bg-brand' : 'bg-neutral-900/10 dark:bg-white/10'
                  }`}
                />
              )}
              <span
                aria-hidden
                className={`relative z-10 grid size-11 place-items-center rounded-full transition ${
                  state === 'done'
                    ? 'bg-brand text-white shadow-md shadow-brand/30'
                    : state === 'skipped'
                      ? 'bg-white/70 text-neutral-400 dark:bg-white/10'
                      : state === 'running'
                        ? 'bg-white text-brand ring-4 ring-brand/25 dark:bg-white/15 dark:text-mint'
                        : 'bg-white/60 text-neutral-400 dark:bg-white/5 dark:text-neutral-500'
                }`}
              >
                {state === 'running' && (
                  <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-brand" />
                )}
                <Icon name={state === 'done' ? 'check' : state === 'skipped' ? 'skip' : STEP_ICON[step.id]} className="size-5" />
              </span>
              <div
                className={`flex min-w-0 items-start justify-between gap-3 rounded-xl px-4 py-2.5 transition ${
                  state === 'waiting' ? 'opacity-55' : 'bg-white/75 shadow-sm dark:bg-white/[0.06]'
                }`}
              >
                <div className="min-w-0">
                  <b className="block text-[15px]">{step.title}</b>
                  <span className="block text-sm text-neutral-600 [overflow-wrap:anywhere] dark:text-neutral-400">
                    {state === 'running' ? 'Running…' : state === 'waiting' ? 'Waiting' : e?.detail}
                  </span>
                </div>
                {e?.ms != null && state !== 'running' && (
                  <span className="shrink-0 pt-0.5 font-mono text-xs text-neutral-500">{e.ms} ms</span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
