// AI settings. With nothing set, AI is off and everything runs on the keyword rules.

export interface AiConfig {
  /** "rules" (default) or "openai" (any OpenAI-compatible API) */
  provider: string;
  apiKey: string;
  baseUrl: string;
  model: string;
  timeoutMs: number;
  signature: string;
}

export function readAiConfig(env: Record<string, string | undefined> = {}): AiConfig {
  return {
    provider: (env.AI_PROVIDER || 'rules').toLowerCase(),
    apiKey: env.AI_API_KEY || '',
    baseUrl: env.AI_BASE_URL || 'https://api.openai.com/v1',
    model: env.AI_MODEL || '',
    timeoutMs: Number(env.AI_TIMEOUT_MS) || 15000,
    signature: env.REPLY_SIGNATURE || 'Joshua',
  };
}

/** Returns why AI can't run, or null if it can. */
export function aiUnavailableReason(config: AiConfig): string | null {
  if (config.provider !== 'openai') return 'AI is off (AI_PROVIDER is not "openai")';
  if (!config.apiKey) return 'AI_API_KEY is not set';
  if (!config.model) return 'AI_MODEL is not set';
  return null;
}
