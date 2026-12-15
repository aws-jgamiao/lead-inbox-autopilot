import { STEPS, type StepEvent, type StepId } from '../automation/pipeline.ts';
import type { Lead } from '../automation/types.ts';

interface Props {
  events: Partial<Record<StepId, StepEvent>>;
  lead: Lead | null;
  totalMs: number | null;
}

export function RunPanel({ events, lead, totalMs }: Props) {
  const running = Object.values(events).some((e) => e?.status === 'running');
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
      className="bg-mint p-[clamp(20px,3vw,40px)] pr-[max(5vw,16px)] text-neutral-950 dark:bg-field-night dark:text-mint"
    >
      <h2 className="flex flex-wrap items-baseline justify-between gap-3 text-2xl">
        Automation run
        <small id="run-status" className="font-sans text-sm font-medium opacity-75">
          {status}
        </small>
      </h2>

      <ol className="mt-4 grid list-none gap-2.5 p-0">
        {STEPS.map((step, i) => {
          const e = events[step.id];
          const state = e?.status ?? 'waiting';
          const done = state === 'done' || state === 'skipped';
          return (
            <li
              key={step.id}
              data-step={step.id}
              data-state={state}
              className={`grid grid-cols-[40px_minmax(0,1fr)_auto] items-start gap-3 rounded-xl bg-white/55 px-3.5 py-3 transition-opacity dark:bg-black/35 ${
                state === 'waiting' ? 'opacity-45' : ''
              }`}
            >
              <span
                aria-hidden
                className={`grid size-10 place-items-center rounded-full border-2 font-display font-bold ${
                  done
                    ? 'border-neutral-950 bg-neutral-950 text-mint dark:border-mint dark:bg-mint dark:text-field-night'
                    : state === 'running'
                      ? 'animate-spin border-dashed border-current'
                      : 'border-current'
                }`}
              >
                {state === 'done' ? '✓' : state === 'skipped' ? '–' : i + 1}
              </span>
              <span className="min-w-0">
                <b className="block">{step.title}</b>
                <span className="text-sm opacity-85 [overflow-wrap:anywhere]">
                  {state === 'running' ? 'Running…' : e?.detail ?? 'Waiting'}
                </span>
              </span>
              <span className="whitespace-nowrap pt-0.5 text-[13px] opacity-70">
                {done && e?.ms != null ? `${e.ms} ms` : ''}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
