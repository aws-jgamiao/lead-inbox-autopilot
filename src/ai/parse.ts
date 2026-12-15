import { isLabel, type Triage } from './types.ts';

// AI output can't be trusted blindly. This checks it and throws if anything is off,
// so the caller can fall back to the rules.
export function parseAiResult(raw: string): Omit<Triage, 'source' | 'note'> {
  const data = JSON.parse(extractJson(raw)) as Record<string, unknown>;

  const label = String(data.label ?? '').toLowerCase().trim();
  if (!isLabel(label)) throw new Error(`AI returned an unknown label: "${String(data.label)}"`);

  const confidence = Number(data.confidence);
  if (!Number.isFinite(confidence)) throw new Error('AI returned no confidence number');

  let reply = typeof data.reply === 'string' ? data.reply.trim() : null;
  if (label === 'spam') reply = null; // spam never gets a reply, whatever the model says
  if (label !== 'spam' && !reply) throw new Error('AI returned no reply');

  return {
    label,
    confidence: Math.min(1, Math.max(0, confidence)),
    summary: typeof data.summary === 'string' ? data.summary.trim() : '',
    reply,
  };
}

// Models sometimes wrap JSON in ```json fences or add a sentence around it.
function extractJson(raw: string): string {
  const text = String(raw ?? '');
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('AI response had no JSON object');
  return text.slice(start, end + 1);
}
