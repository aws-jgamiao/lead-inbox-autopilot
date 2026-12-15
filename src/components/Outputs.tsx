import { useState } from 'react';
import type { TeamMessage } from '../automation/notify.ts';
import type { Lead } from '../automation/types.ts';
import { formatTime } from './format.ts';
import { Icon } from './Icon.tsx';
import { LabelChip } from './ui.tsx';

function Empty({ icon, text }: { icon: 'bell' | 'mail'; text: string }) {
  return (
    <div className="grid min-h-40 place-items-center rounded-xl border border-dashed border-line p-6 text-center dark:border-line-dark">
      <div>
        <span className="mx-auto mb-2 grid size-10 place-items-center rounded-full bg-page text-neutral-400 dark:bg-page-dark">
          <Icon name={icon} />
        </span>
        <p className="muted text-sm">{text}</p>
      </div>
    </div>
  );
}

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
    <section className="container-page mt-6 grid items-start gap-6 md:grid-cols-2">
      <div className="card p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Icon name="bell" className="size-4 text-brand" />
          <h3 className="text-lg">Team notification</h3>
          <span className="muted ml-auto text-xs">Slack / Discord</span>
        </div>
        {!lead || !t ? (
          <Empty icon="bell" text="The team's chat message appears here once a lead is processed." />
        ) : (
          <div id="team-message" className="rounded-xl bg-page p-4 dark:bg-page-dark">
            <div className="grid grid-cols-[36px_minmax(0,1fr)] gap-3">
              <div className="grid size-9 place-items-center rounded-lg bg-neutral-900 font-display text-xs font-bold text-mint dark:bg-mint dark:text-neutral-900">
                LA
              </div>
              <div className="min-w-0">
                <div className="text-sm">
                  <b>Lead Autopilot</b>
                  <span className="ml-1.5 rounded bg-neutral-200 px-1 text-[10px] font-semibold uppercase text-neutral-600 dark:bg-neutral-700 dark:text-neutral-300">
                    app
                  </span>
                  <span className="muted ml-2 text-xs">
                    {formatTime(lead.receivedAt)} · {message?.channel ?? 'archive'}
                  </span>
                </div>
                {message ? (
                  <>
                    <p className="mt-1">
                      {message.mentionOnCall && (
                        <span className="mr-1 rounded bg-amber-100 px-1 font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                          @on-call
                        </span>
                      )}
                      New lead from <b>{lead.name}</b> <LabelChip label={t.label} />
                    </p>
                    <p className="muted mt-2 border-l-4 border-line pl-3 text-sm [overflow-wrap:anywhere] dark:border-line-dark">
                      {lead.message}
                    </p>
                    <p className="muted mt-2 text-xs">Draft reply ready · lead #{lead.id}</p>
                  </>
                ) : (
                  <p className="mt-1 text-sm">No message posted. Lead #{lead.id} was archived as spam.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="card p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Icon name="mail" className="size-4 text-brand" />
          <h3 className="text-lg">Draft reply</h3>
          {t && <span className="muted ml-auto text-xs">{t.source === 'ai' ? 'Written by AI' : 'From reply templates · AI off'}</span>}
        </div>
        {!lead || !t ? (
          <Empty icon="mail" text="A ready-to-send reply appears here, waiting for a human to approve." />
        ) : (
          <div id="draft-reply" className="overflow-hidden rounded-xl border border-line dark:border-line-dark">
            <div className="grid gap-0.5 border-b border-line bg-page px-4 py-2.5 text-sm dark:border-line-dark dark:bg-page-dark">
              <span className="truncate">
                <span className="muted">To:</span> {lead.name} &lt;{lead.email}&gt;
              </span>
              <span>
                <span className="muted">Subject:</span> Re: your message
              </span>
            </div>
            <div className="whitespace-pre-wrap p-4 text-[15px] leading-relaxed [overflow-wrap:anywhere]">
              {t.reply ?? 'No reply drafted. The message was marked as spam and archived.'}
            </div>
            {t.reply && (
              <div className="flex items-center gap-3 border-t border-line px-4 py-2.5 dark:border-line-dark">
                <button type="button" onClick={copy} className="btn-ghost min-h-9 px-3">
                  <Icon name="copy" className="size-4" />
                  Copy reply
                </button>
                <span className="muted text-xs">{copied}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
