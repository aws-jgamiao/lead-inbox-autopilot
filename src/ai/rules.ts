import type { Label } from './types.ts';

// Keyword rules: the free, offline way to label a lead.
// Used when AI is off, and as the backup when an AI call fails.

const KEYWORDS: Record<Label, string[]> = {
  urgent: [
    'urgent', 'asap', 'emergency', 'immediately', 'right now', 'today',
    'down', 'broken', 'not working', "won't load", 'wont load', 'crash',
    'error', 'outage', 'losing sales', 'lose sales',
  ],
  sales: [
    'quote', 'pricing', 'price', 'cost', 'budget', 'hire', 'proposal',
    'project', 'build', 'website', 'app', 'interested', 'timeline', 'rate',
  ],
  support: [
    'how do i', 'help', 'question', 'login', 'log in', 'password', 'reset',
    'account', 'invoice', 'charged', "can't", 'cannot', 'issue',
  ],
  spam: [
    'seo', 'backlinks', 'crypto', 'winner', 'click here', 'guaranteed',
    'rank #1', 'free money', 'promotion', 'limited offer', 'casino',
  ],
};

export interface RulesResult {
  label: Label;
  confidence: number;
  matched: string[];
}

export function classifyWithRules(message: string): RulesResult {
  const text = String(message || '').toLowerCase();

  let best: { label: Label; hits: string[] } = { label: 'support', hits: [] };
  let totalHits = 0;

  for (const label of Object.keys(KEYWORDS) as Label[]) {
    const hits = KEYWORDS[label].filter((word) => text.includes(word));
    totalHits += hits.length;
    // Ties go to the label listed first, so "urgent" wins over "sales".
    if (hits.length > best.hits.length) best = { label, hits };
  }

  // Nothing matched: default to support with low confidence so a human checks it.
  if (best.hits.length === 0) {
    return { label: 'support', confidence: 0.4, matched: [] };
  }

  const share = best.hits.length / totalHits; // how dominant the winning label is
  const confidence = Math.min(0.95, 0.5 + 0.3 * share + 0.05 * best.hits.length);

  return { label: best.label, confidence: Math.round(confidence * 100) / 100, matched: best.hits };
}
