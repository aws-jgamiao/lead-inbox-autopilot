import { LABELS } from '../ai/index.ts';
import type { Lead } from '../automation/types.ts';
import { formatTime, LABEL_DOT } from './format.ts';
import { Icon } from './Icon.tsx';
import { LabelChip } from './ui.tsx';

interface Props {
  leads: Lead[];
  highlightId: number | null;
  onReset: () => void;
  busy: boolean;
}

const COLS = 'md:grid-cols-[84px_190px_96px_minmax(0,1fr)]';

export function Inbox({ leads, highlightId, onReset, busy }: Props) {
  const rows = [...leads].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
  const count = (label: string) => leads.filter((l) => l.triage?.label === label).length;
  const total = Math.max(1, leads.length);

  return (
    <section className="container-page mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="card min-w-0 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6 dark:border-line-dark">
          <div>
            <h3 className="text-lg">Lead inbox</h3>
            <p className="muted text-sm">Every lead, saved and labelled</p>
          </div>
          <button type="button" onClick={onReset} disabled={busy} className="btn-ghost">
            <Icon name="reset" className="size-4" />
            Reset demo
          </button>
        </div>

        <div className={`hidden gap-4 border-b border-line bg-page/60 px-6 py-2.5 text-xs font-semibold text-neutral-500 md:grid dark:border-line-dark dark:bg-transparent ${COLS}`}>
          <span>Received</span>
          <span>From</span>
          <span>Label</span>
          <span>Message</span>
        </div>
        <ul id="inbox-rows">
          {rows.map((l) => (
            <li
              key={l.id}
              className={`grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1.5 border-b border-line px-5 py-3.5 last:border-b-0 sm:px-6 md:items-start dark:border-line-dark ${COLS} ${
                l.id === highlightId ? 'bg-mint-soft dark:bg-[#0f241a]' : ''
              }`}
            >
              <span className="muted col-start-2 row-start-1 text-sm md:col-auto md:row-auto md:pt-0.5">{formatTime(l.receivedAt)}</span>
              <span className="col-start-1 row-start-1 min-w-0 md:col-auto md:row-auto">
                <b className="block text-[15px]">{l.name}</b>
                <span className="muted block truncate text-xs">{l.email}</span>
              </span>
              <span className="col-span-2 md:col-auto md:pt-0.5">{l.triage && <LabelChip label={l.triage.label} />}</span>
              <span className="col-span-2 text-sm text-neutral-600 md:col-auto dark:text-neutral-400">{l.message}</span>
            </li>
          ))}
        </ul>
        <p className="muted border-t border-line px-5 py-3 text-xs sm:px-6 dark:border-line-dark">
          The first four leads are samples. Your messages stay in this browser only.
        </p>
      </div>

      <div className="card self-start p-5 sm:p-6">
        <h3 className="text-lg">Today so far</h3>
        <div className="mt-3 flex items-baseline gap-2">
          <span id="lead-total" className="font-display text-5xl font-bold">
            {leads.length}
          </span>
          <span className="muted text-sm">leads handled automatically</span>
        </div>

        <div className="mt-5 flex h-3 gap-0.5 overflow-hidden rounded-full bg-page dark:bg-page-dark">
          {LABELS.map((label) => (
            <div
              key={label}
              className={`h-full transition-[width] duration-500 ${LABEL_DOT[label]}`}
              style={{ width: `${(count(label) / total) * 100}%` }}
            />
          ))}
        </div>

        <ul className="mt-5 grid gap-3">
          {LABELS.map((label) => (
            <li key={label} className="flex items-center gap-3">
              <span className={`size-2.5 rounded-full ${LABEL_DOT[label]}`} />
              <span className="flex-1 font-medium capitalize">{label}</span>
              <span className="muted text-sm">{Math.round((count(label) / total) * 100)}%</span>
              <span className="w-6 text-right font-semibold">{count(label)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
