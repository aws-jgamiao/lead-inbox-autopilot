import { describe, expect, test } from 'vitest';
import { readAiConfig, triageLead } from './index.ts';
import { parseAiResult } from './parse.ts';
import { classifyWithRules } from './rules.ts';

const lead = (message: string) => ({ name: 'Maria Santos', email: 'maria@example.com', message });
const AI_ON = readAiConfig({ AI_PROVIDER: 'openai', AI_API_KEY: 'test-key', AI_MODEL: 'test-model' });

/** A fake fetch that returns whatever text we want the "model" to say. */
const fakeFetch = (content: string, status = 200) =>
  (async () =>
    ({
      ok: status < 400,
      status,
      json: async () => ({ choices: [{ message: { content } }] }),
    }) as Response) as typeof fetch;

describe('keyword rules', () => {
  test('label the four sample messages correctly', () => {
    expect(classifyWithRules("Our site is down, customers can't pay. ASAP!").label).toBe('urgent');
    expect(classifyWithRules('Could you send a quote for a mobile app?').label).toBe('sales');
    expect(classifyWithRules('How do I reset my password?').label).toBe('support');
    expect(classifyWithRules('Guaranteed rank #1, buy backlinks, click here').label).toBe('spam');
  });

  test('default to support with low confidence when nothing matches', () => {
    const r = classifyWithRules('Hello there');
    expect(r.label).toBe('support');
    expect(r.confidence).toBeLessThan(0.5);
  });
});

describe('parsing AI output', () => {
  const json = '{"label":"sales","confidence":0.92,"summary":"Wants an app","reply":"Hi!"}';

  test('accepts clean JSON and JSON wrapped in code fences', () => {
    expect(parseAiResult(json).label).toBe('sales');
    expect(parseAiResult('```json\n' + json + '\n```').confidence).toBe(0.92);
  });

  test('rejects unknown labels, missing replies and non-JSON', () => {
    expect(() => parseAiResult('{"label":"angry","confidence":1,"reply":"x"}')).toThrow();
    expect(() => parseAiResult('{"label":"sales","confidence":1,"reply":""}')).toThrow();
    expect(() => parseAiResult('not json at all')).toThrow();
  });

  test('spam never gets a reply, even if the model wrote one', () => {
    expect(parseAiResult('{"label":"spam","confidence":0.99,"reply":"Thanks!"}').reply).toBeNull();
  });
});

describe('triageLead', () => {
  test('with no settings, uses rules and makes no network call', async () => {
    let called = false;
    const r = await triageLead(lead('Can you send a quote?'), {
      fetchImpl: (async () => {
        called = true;
        return new Response();
      }) as typeof fetch,
    });
    expect(r.source).toBe('rules');
    expect(r.label).toBe('sales');
    expect(r.reply).toMatch(/^Hi Maria,/);
    expect(called).toBe(false);
  });

  test('with AI switched on, uses the AI result', async () => {
    const r = await triageLead(lead('My checkout page shows an error'), {
      config: AI_ON,
      fetchImpl: fakeFetch('{"label":"urgent","confidence":0.88,"summary":"Checkout broken","reply":"Hi Maria, on it."}'),
    });
    expect(r).toMatchObject({ source: 'ai', label: 'urgent', reply: 'Hi Maria, on it.' });
  });

  test('falls back to rules when the AI API errors', async () => {
    const r = await triageLead(lead('Site is down ASAP'), { config: AI_ON, fetchImpl: fakeFetch('', 500) });
    expect(r).toMatchObject({ source: 'rules', label: 'urgent' });
    expect(r.note).toMatch(/AI failed/);
  });

  test('falls back to rules when the AI returns nonsense', async () => {
    const r = await triageLead(lead('Need a quote'), { config: AI_ON, fetchImpl: fakeFetch('Sure! Here you go.') });
    expect(r).toMatchObject({ source: 'rules', label: 'sales' });
  });

  test('a missing key means rules, with a clear note why', async () => {
    const r = await triageLead(lead('Need a quote'), {
      config: readAiConfig({ AI_PROVIDER: 'openai', AI_MODEL: 'x' }),
    });
    expect(r.source).toBe('rules');
    expect(r.note).toBe('AI_API_KEY is not set');
  });
});
