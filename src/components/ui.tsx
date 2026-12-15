import type { Label } from '../ai/index.ts';
import { LABEL_DOT } from './format.ts';

const CHIP: Record<Label, string> = {
  urgent: 'bg-red-50 text-red-700 ring-red-200 dark:bg-red-500/15 dark:text-red-300 dark:ring-red-500/30',
  sales: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
  support: 'bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30',
  spam: 'bg-neutral-100 text-neutral-500 ring-neutral-200 dark:bg-neutral-500/15 dark:text-neutral-400 dark:ring-neutral-500/30',
};


export function LabelChip({ label }: { label: Label }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset ${CHIP[label]}`}
    >
      <span className={`size-1.5 rounded-full ${LABEL_DOT[label]}`} />
      {label}
    </span>
  );
}
