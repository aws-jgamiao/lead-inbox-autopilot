export const LABELS = ['urgent', 'sales', 'support', 'spam'] as const;

export type Label = (typeof LABELS)[number];

export const isLabel = (value: unknown): value is Label =>
  typeof value === 'string' && (LABELS as readonly string[]).includes(value);

/** What arrives from the contact form. */
export interface LeadInput {
  name: string;
  email: string;
  message: string;
}

/** What the triage step decides about a lead. */
export interface Triage {
  label: Label;
  /** 0 to 1 */
  confidence: number;
  summary: string;
  /** Draft reply, or null for spam. */
  reply: string | null;
  source: 'ai' | 'rules';
  /** Why rules were used instead of AI, if they were. */
  note?: string;
}
