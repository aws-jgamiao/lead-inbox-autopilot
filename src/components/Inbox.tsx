import { LABELS } from '../ai/index.ts';
import type { Lead } from '../automation/types.ts';
import { btn, formatTime } from './format.ts';
import { LabelChip } from './ui.tsx';

interface Props {
  leads: Lead[];
  highlightId: number | null;
  onReset: () => void;
  busy: boolean;
}

export function Inbox({ leads, highlightId, onReset, busy }: Props) {
  const rows = [...leads].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
  const count = (label: string) => leads.filter((l) => l.triage?.label === label).length;
  const max = Math.max(1, ...LABELS.map(count));

  return (
    <section className="border-t-[1.5px] border-neutral-950 px-[max(5vw,16px)] py-[clamp(28px,4vw,56px)] dark:border-neutral-100">
      <div className="mx-auto grid max-w-[1240px] gap-8 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xl">
              Lead inbox{' '}
              <span className="font-sans text-[13px] font-normal text-neutral-600 dark:text-neutral-400">
                saved in the database
              </span>
            </h3>
            <button
              type="button"
              onClick={onReset}
              disabled={busy}
              className={`${btn} border-neutral-200 text-sm font-medium dark:border-neutral-800`}
            >
              Reset demo
            </button>
          </div>

          <table className="w-full border-collapse text-[15px]">
            <thead className="hidden sm:table-header-group">
              <tr className="text-left text-[13px] text-neutral-600 dark:text-neutral-400">
                {['Received', 'From', 'Label', 'Message'].map((h) => (
                  <th key={h} className="border-b-[1.5px] border-neutral-950 py-2 pr-3 font-semibold dark:border-neutral-100">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody id="inbox-rows">
              {rows.map((l) => (
                <tr
                  key={l.id}
                  className={`grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 border-b border-neutral-200 py-3 sm:table-row sm:py-0 dark:border-neutral-800 ${
                    l.id === highlightId ? 'bg-emerald-50 dark:bg-field-night' : ''
                  }`}
                >
                  <td className="whitespace-nowrap align-top sm:py-2.5 sm:pr-3">{formatTime(l.receivedAt)}</td>
                  <td className="align-top sm:py-2.5 sm:pr-3">
                    <b>{l.name}</b>
                    <br />
                    <span className="text-[13px] text-neutral-600 [overflow-wrap:break-word] dark:text-neutral-400">{l.email}</span>
                  </td>
                  <td className="align-top sm:py-2.5 sm:pr-3">{l.triage && <LabelChip label={l.triage.label} />}</td>
                  <td className="align-top text-neutral-600 [overflow-wrap:anywhere] sm:py-2.5 sm:pr-3 dark:text-neutral-400">
                    {l.message}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-[13px] text-neutral-600 dark:text-neutral-400">
            The first four leads are samples. Your messages are kept in this browser only.
          </p>
        </div>

        <div>
          <h3 className="mb-3 text-xl">Today so far</h3>
          <div id="lead-total" className="font-display text-[52px] font-bold leading-none">
            {leads.length}
          </div>
          <p className="mb-4 text-[13px] text-neutral-600 dark:text-neutral-400">leads handled automatically</p>
          <div className="grid gap-3">
            {LABELS.map((label) => (
              <div key={label}>
                <div className="flex justify-between font-semibold capitalize">
                  <span>{label}</span>
                  <span>{count(label)}</span>
                </div>
                <div className="mt-1 h-3 overflow-hidden rounded-md bg-neutral-200 dark:bg-neutral-800">
                  <div
                    className={`h-full transition-[width] duration-500 ${
                      label === 'sales' ? 'bg-mint-deep' : 'bg-neutral-950 dark:bg-neutral-100'
                    }`}
                    style={{ width: `${(count(label) / max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
