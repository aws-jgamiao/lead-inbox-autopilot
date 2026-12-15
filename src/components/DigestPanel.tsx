import { useState } from 'react';
import { buildDigest, type Digest } from '../automation/digest.ts';
import type { Lead } from '../automation/types.ts';
import { btn, REPO_URL } from './format.ts';

export function DigestPanel({ leads }: { leads: Lead[] }) {
  const [digest, setDigest] = useState<{ d: Digest; at: Date } | null>(null);

  function run() {
    const at = new Date();
    setDigest({ d: buildDigest(leads, at), at });
  }

  return (
    <section className="bg-neutral-950 px-[max(5vw,16px)] py-[clamp(28px,4vw,56px)] text-white dark:bg-neutral-900">
      <div className="mx-auto grid max-w-[1240px] items-start gap-8 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        <div>
          <h2 className="text-[clamp(26px,3.5vw,38px)]">Daily summary, sent by a scheduled job</h2>
          <p className="mt-3 opacity-80">
            A GitHub Actions workflow runs every morning at 8:00 AM Manila time (
            <code className="rounded-md bg-white/15 px-1.5 text-sm">cron: "0 0 * * *"</code> in UTC), counts the last
            24 hours of leads and sends this report.{' '}
            <a className="underline" href={`${REPO_URL}/actions/workflows/daily-digest.yml`}>
              See its runs
            </a>
            .
          </p>
          <button id="run-digest" type="button" onClick={run} className={`${btn} mt-4 border-white`}>
            Run the daily job now
          </button>
        </div>

        <div id="digest-email" className="rounded-xl bg-white p-5 text-[15px] text-neutral-950 dark:bg-neutral-950 dark:text-neutral-100">
          {!digest ? (
            <span className="text-[13px] text-neutral-600 dark:text-neutral-400">
              Press the button to generate today's email.
            </span>
          ) : (
            <>
              <div className="mb-3 grid gap-0.5 border-b border-neutral-200 pb-2.5 text-sm text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
                <span>
                  From: <b className="text-neutral-950 dark:text-neutral-100">Lead Autopilot</b>
                </span>
                <span>
                  Subject: <b className="text-neutral-950 dark:text-neutral-100">{digest.d.subject}</b>
                </span>
                <span>
                  {digest.at.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
                </span>
              </div>
              <p className="mb-2">Good morning! Here's what came in during the last 24 hours:</p>
              <ul className="my-2 list-disc pl-5">
                <li>
                  <b>{digest.d.counts.urgent}</b> urgent, {digest.d.counts.sales} sales, {digest.d.counts.support} support,{' '}
                  {digest.d.counts.spam} spam (archived)
                </li>
                {digest.d.needsAttention.length > 0 && <li>Needs you first: {digest.d.needsAttention.join(', ')}</li>}
                {digest.d.newProjects.length > 0 && <li>Possible new projects: {digest.d.newProjects.join(', ')}</li>}
                <li>{digest.d.draftsWaiting} draft replies are waiting for approval</li>
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
