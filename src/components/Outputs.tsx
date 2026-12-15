import { useState } from 'react';
import type { TeamMessage } from '../automation/notify.ts';
import type { Lead } from '../automation/types.ts';
import { btn, formatTime } from './format.ts';
import { LabelChip } from './ui.tsx';

const empty =
  'rounded-xl border-[1.5px] border-dashed border-neutral-200 p-4 text-neutral-600 dark:border-neutral-800 dark:text-neutral-400';
const card = 'rounded-xl border-[1.5px] border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900';

export function Outputs({ lead, message }: { lead: Lead | null; message: TeamMessage | null }) {
  const [copied, setCopied] = useState('');
  const t = lead?.triage;

  async function copy() {
    try {
      await navigator.clipboard.writeText(t?.reply ?? '');
      setCopied('Copied');
    } catch {
      setCopied('Copy not allowed here');
    }
  }

  return (
    <section className="px-[max(5vw,16px)] py-[clamp(28px,4vw,56px)]">
      <div className="mx-auto grid max-w-[1240px] gap-6 md:grid-cols-2">
        <div>
          <h3 className="mb-3 text-xl">Team notification</h3>
          {!lead || !t ? (
            <div className={empty}>The Slack or Discord message shows here once a lead is processed.</div>
          ) : (
            <div id="team-message" className={`${card} grid grid-cols-[40px_minmax(0,1fr)] gap-3`}>
              <div className="grid size-10 place-items-center rounded-lg bg-neutral-950 font-display text-[15px] font-bold text-white dark:bg-white dark:text-neutral-950">
                LA
              </div>
              <div className="min-w-0">
                <div className="font-semibold">
                  Lead Autopilot{' '}
                  <small className="ml-1 font-normal text-neutral-600 dark:text-neutral-400">
                    {formatTime(lead.receivedAt)} · {message?.channel ?? 'archive'}
                  </small>
                </div>
                {message ? (
                  <>
                    <p className="my-1">
                      {message.mentionOnCall && <b>@on-call </b>}New lead from <b>{lead.name}</b>{' '}
                      <LabelChip label={t.label} />
                    </p>
                    <p className="mt-1.5 border-l-[3px] border-neutral-200 pl-2.5 text-neutral-600 [overflow-wrap:anywhere] dark:border-neutral-700 dark:text-neutral-400">
                      {lead.message}
                    </p>
                    <p className="mt-1.5 text-[13px] text-neutral-600 dark:text-neutral-400">
                      Draft reply ready · lead #{lead.id}
                    </p>
                  </>
                ) : (
                  <p className="my-1">No message posted. Lead #{lead.id} was archived as spam.</p>
                )}
              </div>
            </div>
          )}
        </div>

        <div>
          <h3 className="mb-3 text-xl">Draft reply</h3>
          {!t ? (
            <div className={empty}>A ready-to-send reply shows here, waiting for a human to approve.</div>
          ) : (
            <>
              <div id="draft-reply" className={`${card} whitespace-pre-wrap [overflow-wrap:anywhere]`}>
                {t.reply ?? '(No reply drafted. Message marked as spam and archived.)'}
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[13px] text-neutral-600 dark:text-neutral-400">
                {t.reply && (
                  <button type="button" onClick={copy} className={`${btn} border-current text-neutral-950 dark:text-neutral-100`}>
                    Copy reply
                  </button>
                )}
                <span>{copied || `Written by ${t.source === 'ai' ? 'AI' : 'reply templates (AI is off in this demo)'}`}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
