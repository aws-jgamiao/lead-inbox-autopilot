import { useState } from 'react';
import { buildDigest, type Digest } from '../automation/digest.ts';
import type { Lead } from '../automation/types.ts';
import { REPO_URL } from './format.ts';
import { Icon } from './Icon.tsx';

const STATS = [
  ['urgent', 'Urgent', 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300'],
  ['sales', 'Sales', 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'],
  ['support', 'Support', 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'],
  ['spam', 'Spam', 'bg-neutral-100 text-neutral-600 dark:bg-neutral-500/15 dark:text-neutral-400'],
] as const;

export function DigestPanel({ leads }: { leads: Lead[] }) {
  const [digest, setDigest] = useState<{ d: Digest; at: Date } | null>(null);

  function run() {
    const at = new Date();
    setDigest({ d: buildDigest(leads, at), at });
  }

  return (
    <section className="container-page mt-6">
      <div className="grid items-center gap-8 rounded-2xl bg-neutral-900 p-6 text-white sm:p-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] dark:bg-card-dark dark:ring-1 dark:ring-line-dark">
        <div>
          <p className="text-sm font-semibold text-mint">Step 3 · Every morning</p>
          <h2 className="mt-1 text-3xl">Daily summary from a scheduled job</h2>
          <p className="mt-3 text-neutral-300">
            A GitHub Actions workflow runs at 8:00 AM Manila time, counts the last 24 hours of leads and sends this
            report by email or chat.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 font-mono text-xs text-neutral-200">
            <Icon name="clock" className="size-3.5" />
            cron: "0 0 * * *" (UTC)
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <button id="run-digest" type="button" onClick={run} className="btn bg-mint text-neutral-900 hover:bg-white">
              Run the daily job now
            </button>
            <a className="btn text-neutral-300 hover:text-white" href={`${REPO_URL}/actions/workflows/daily-digest.yml`}>
              See real runs
              <Icon name="arrow" className="size-4" />
            </a>
          </div>
        </div>

        <div id="digest-email" className="overflow-hidden rounded-xl bg-white text-neutral-900 shadow-2xl dark:bg-page-dark dark:text-neutral-100">
          <div className="flex items-center gap-1.5 border-b border-line px-4 py-3 dark:border-line-dark">
            <span className="size-2.5 rounded-full bg-red-400" />
            <span className="size-2.5 rounded-full bg-amber-400" />
            <span className="size-2.5 rounded-full bg-emerald-400" />
            <span className="muted ml-2 text-xs">Inbox</span>
          </div>
          {!digest ? (
            <div className="grid min-h-56 place-items-center p-6 text-center">
              <div>
                <span className="mx-auto mb-2 grid size-10 place-items-center rounded-full bg-page text-neutral-400 dark:bg-card-dark">
                  <Icon name="mail" />
                </span>
                <p className="muted text-sm">Press the button to generate today's email.</p>
              </div>
            </div>
          ) : (
            <div className="p-5">
              <div className="grid gap-0.5 text-sm">
                <span>
                  <span className="muted">From:</span> <b>Lead Autopilot</b>
                </span>
                <span>
                  <span className="muted">Subject:</span> <b>{digest.d.subject}</b>
                </span>
                <span className="muted text-xs">
                  {digest.at.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}, 8:00 AM
                </span>
              </div>
              <p className="mt-4 text-[15px]">Good morning! Here's what came in during the last 24 hours:</p>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {STATS.map(([key, label, tone]) => (
                  <div key={key} className={`rounded-xl px-3 py-2.5 ${tone}`}>
                    <div className="font-display text-2xl font-bold">{digest.d.counts[key]}</div>
                    <div className="text-xs font-medium">{label}</div>
                  </div>
                ))}
              </div>
              <ul className="mt-4 grid gap-1.5 text-[15px]">
                {digest.d.needsAttention.length > 0 && (
                  <li>
                    <b>Needs you first:</b> {digest.d.needsAttention.join(', ')}
                  </li>
                )}
                {digest.d.newProjects.length > 0 && (
                  <li>
                    <b>Possible new projects:</b> {digest.d.newProjects.join(', ')}
                  </li>
                )}
                <li>
                  <b>{digest.d.draftsWaiting}</b> draft replies are waiting for approval
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
