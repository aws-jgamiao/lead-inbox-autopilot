import type { Label } from './types.ts';

// Ready-made replies, used when AI is off or fails. Spam never gets a reply.

const BODIES: Record<Label, string | null> = {
  urgent:
    "Thanks for flagging this. I've marked it as urgent and I'm looking into it now. " +
    "I'll update you within the hour with what's wrong and how we'll fix it.",
  sales:
    'Thanks for reaching out, this sounds like a great project. To put together an accurate ' +
    'quote and timeline, could you share the main features you need, your ideal launch date, ' +
    'and any apps or sites you like as a reference?',
  support:
    "Thanks for your message. I'm checking this now and will get back to you shortly with the next steps.",
  spam: null,
};

export function templateReply(
  label: Label,
  { name = '', signature = 'Joshua' }: { name?: string; signature?: string } = {},
): string | null {
  const body = BODIES[label];
  if (!body) return null;
  const first = name.trim().split(/\s+/)[0] || 'there';
  return `Hi ${first},\n\n${body}\n\n${signature}`;
}
