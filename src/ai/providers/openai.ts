import type { ChatMessage } from '../prompt.ts';

// Calls any OpenAI-compatible chat API (OpenAI, Groq, OpenRouter, a local Ollama, ...).
// Only runs when AI_PROVIDER=openai and AI_API_KEY is set, and only on a server:
// never ship an API key to the browser.

export interface ChatCompletionArgs {
  messages: ChatMessage[];
  apiKey: string;
  baseUrl: string;
  model: string;
  timeoutMs?: number;
  /** Swap in a fake for tests. */
  fetchImpl?: typeof fetch;
}

export async function chatCompletion({
  messages,
  apiKey,
  baseUrl,
  model,
  timeoutMs = 15000,
  fetchImpl = fetch,
}: ChatCompletionArgs): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.2,
        response_format: { type: 'json_object' },
      }),
      signal: controller.signal,
    });

    if (!res.ok) throw new Error(`AI API responded ${res.status}`);

    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error('AI API returned an empty answer');
    return content;
  } finally {
    clearTimeout(timer);
  }
}
