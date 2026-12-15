import { LABELS, type Label } from '../ai/index.ts';
import type { Lead } from './types.ts';

export interface Digest {
  subject: string;
  total: number;
  counts: Record<Label, number>;
  needsAttention: string[];
  newProjects: string[];
  draftsWaiting: number;
  markdown: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Summarises the last 24 hours of leads. Used by the demo and the scheduled job. */
export function buildDigest(leads: Lead[], now: Date = new Date()): Digest {
  const recent = leads.filter((l) => {
    const age = now.getTime() - new Date(l.receivedAt).getTime();
    return age >= 0 && age <= DAY_MS && l.triage;
  });

  const counts = Object.fromEntries(LABELS.map((label) => [label, 0])) as Record<Label, number>;
  for (const lead of recent) counts[lead.triage!.label] += 1;

  const namesFor = (label: Label) => recent.filter((l) => l.triage!.label === label).map((l) => l.name);
  const needsAttention = namesFor('urgent');
  const newProjects = namesFor('sales');
  const draftsWaiting = recent.filter((l) => l.triage!.reply).length;

  const subject =
    recent.length === 0
      ? 'No new leads in the last 24 hours'
      : `${recent.length} new lead${recent.length === 1 ? '' : 's'}, ${counts.urgent} urgent`;

  const markdown = [
    `## ${subject}`,
    '',
    '| Urgent | Sales | Support | Spam |',
    '|---|---|---|---|',
    `| ${counts.urgent} | ${counts.sales} | ${counts.support} | ${counts.spam} |`,
    '',
    needsAttention.length ? `- **Needs you first:** ${needsAttention.join(', ')}` : '',
    newProjects.length ? `- **Possible new projects:** ${newProjects.join(', ')}` : '',
    `- **Draft replies waiting for approval:** ${draftsWaiting}`,
  ]
    .filter((line, i, all) => line !== '' || all[i - 1] !== '')
    .join('\n');

  return { subject, total: recent.length, counts, needsAttention, newProjects, draftsWaiting, markdown };
}
