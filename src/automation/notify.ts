import type { Lead } from './types.ts';

export interface TeamMessage {
  channel: string;
  text: string;
  mentionOnCall: boolean;
}

/** Builds the Slack/Discord message for a triaged lead. Spam gets no message. */
export function buildTeamMessage(lead: Lead): TeamMessage | null {
  const t = lead.triage;
  if (!t || t.label === 'spam') return null;

  const urgent = t.label === 'urgent';
  const label = t.label[0].toUpperCase() + t.label.slice(1);
  const lines = [
    `${urgent ? '@on-call ' : ''}New ${label} lead from ${lead.name} <${lead.email}>`,
    `> ${lead.message.replace(/\n+/g, ' ')}`,
    t.reply ? `Draft reply is ready (lead #${lead.id}).` : `Lead #${lead.id}`,
  ];

  return { channel: '#leads', text: lines.join('\n'), mentionOnCall: urgent };
}

/** Posts a message to a Slack or Discord incoming webhook. */
export async function postToWebhook(
  url: string,
  message: TeamMessage,
  fetchImpl: typeof fetch = fetch,
): Promise<void> {
  // Slack reads "text", Discord reads "content": sending both works for either.
  const res = await fetchImpl(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: message.text, content: message.text }),
  });
  if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
}
