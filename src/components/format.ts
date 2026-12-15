import type { Label } from '../ai/index.ts';

export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

export const REPO_URL = 'https://github.com/aws-jgamiao/lead-inbox-autopilot';

export const LABEL_DOT: Record<Label, string> = {
  urgent: 'bg-red-500',
  sales: 'bg-emerald-500',
  support: 'bg-sky-500',
  spam: 'bg-neutral-400',
};
