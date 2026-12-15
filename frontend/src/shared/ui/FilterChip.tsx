import { X } from 'lucide-react';
import type { ReactNode } from 'react';

type FilterChipProps = {
  label: ReactNode;
  onRemove?: () => void;
  removeLabel?: string;
};

/** Compact removable chip used to show active directory filters. */
export function FilterChip({ label, onRemove, removeLabel = 'Remove filter' }: FilterChipProps) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-indigo-100 bg-brand-tint py-1 pl-2.5 pr-1 text-xs font-medium text-indigo-800">
      <span className="min-w-0 truncate">{label}</span>
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel}
          className="grid h-5 w-5 shrink-0 cursor-pointer place-items-center rounded-full text-indigo-500 transition-colors hover:bg-indigo-100 hover:text-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      ) : null}
    </span>
  );
}
