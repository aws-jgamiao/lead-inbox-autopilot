export const btn =
  'inline-flex min-h-11 items-center justify-center rounded-[10px] border-[1.5px] px-4 font-semibold transition disabled:cursor-default disabled:opacity-45';

export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

export const REPO_URL = 'https://github.com/aws-jgamiao/lead-inbox-autopilot';
