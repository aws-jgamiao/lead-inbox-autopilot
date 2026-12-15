import type { Label } from '../ai/index.ts';

const CHIP: Record<Label, string> = {
  urgent: 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950 dark:border-white',
  sales: 'bg-mint text-neutral-950 border-neutral-950',
  support: 'border-current',
  spam: 'border-current opacity-60 line-through',
};

export function LabelChip({ label }: { label: Label }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full border-[1.5px] px-2.5 py-px text-[13px] font-semibold capitalize ${CHIP[label]}`}
    >
      {label}
    </span>
  );
}
