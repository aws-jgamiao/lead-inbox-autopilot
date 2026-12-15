import { aiUnavailableReason, readAiConfig, type AiConfig } from './config.ts';
import { parseAiResult } from './parse.ts';
import { buildMessages } from './prompt.ts';
import { chatCompletion } from './providers/openai.ts';
import { classifyWithRules } from './rules.ts';
import { templateReply } from './templates.ts';
import type { LeadInput, Triage } from './types.ts';

export * from './types.ts';
export { readAiConfig, type AiConfig } from './config.ts';

/**
 * Labels a lead and drafts a reply: with AI if it's switched on, otherwise with rules.
 * Never throws because of AI: any AI problem falls back to the rules.
 */
export async function triageLead(
  lead: LeadInput,
  { config = readAiConfig(), fetchImpl }: { config?: AiConfig; fetchImpl?: typeof fetch } = {},
): Promise<Triage> {
  const offReason = aiUnavailableReason(config);

  if (!offReason) {
    try {
      const raw = await chatCompletion({
        messages: buildMessages(lead, { signature: config.signature }),
        apiKey: config.apiKey,
        baseUrl: config.baseUrl,
        model: config.model,
        timeoutMs: config.timeoutMs,
        fetchImpl,
      });
      return { ...parseAiResult(raw), source: 'ai' };
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      return withRules(lead, config, `AI failed, used rules instead: ${reason}`);
    }
  }

  return withRules(lead, config, offReason);
}

function withRules(lead: LeadInput, config: AiConfig, note: string): Triage {
  const { label, confidence, matched } = classifyWithRules(lead.message);
  return {
    label,
    confidence,
    summary: matched.length ? `Matched: ${matched.join(', ')}` : 'No keywords matched',
    reply: templateReply(label, { name: lead.name, signature: config.signature }),
    source: 'rules',
    note,
  };
}
