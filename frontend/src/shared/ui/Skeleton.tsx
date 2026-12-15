import type { HTMLAttributes } from 'react';

type SkeletonProps = HTMLAttributes<HTMLDivElement> & {
  /** Optional fixed height (Tailwind class or arbitrary value). */
  className?: string;
};

/** Generic pulse block for loading placeholders. */
export function Skeleton({ className = '', ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={['animate-pulse rounded-md bg-slate-100', className].filter(Boolean).join(' ')}
      {...props}
    />
  );
}

type TableSkeletonProps = {
  /** Number of placeholder rows. */
  rows?: number;
  /** Number of columns to hint at layout. */
  columns?: number;
  /** Accessible status label. */
  label?: string;
};

/** Table-shaped skeleton used while directory lists load. */
export function TableSkeleton({
  rows = 8,
  columns = 5,
  label = 'Loading results…',
}: TableSkeletonProps) {
  return (
    <section
      className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
      aria-busy="true"
      aria-label={label}
      role="status"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-4 py-2.5 sm:px-5">
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="h-3 w-24" />
      </div>

      <div className="min-h-0 flex-1 overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50/80 px-4 py-2.5 sm:px-5">
          <div className="flex gap-6">
            {Array.from({ length: columns }).map((_, i) => (
              <Skeleton key={i} className={`h-3 ${i === 0 ? 'w-32' : 'w-16'}`} />
            ))}
          </div>
        </div>

        <ul className="m-0 list-none divide-y divide-slate-100 p-0">
          {Array.from({ length: rows }).map((_, row) => (
            <li key={row} className="flex items-center gap-6 px-4 py-3.5 sm:px-5">
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-3.5 w-[min(60%,14rem)]" />
                <Skeleton className="h-3 w-[min(40%,9rem)]" />
              </div>
              <Skeleton className="hidden h-3 w-16 sm:block" />
              <Skeleton className="hidden h-5 w-20 rounded-full sm:block" />
              <Skeleton className="hidden h-3 w-24 md:block" />
              <Skeleton className="h-7 w-24 rounded-lg" />
            </li>
          ))}
        </ul>
      </div>

      <div className="flex shrink-0 items-center justify-between border-t border-slate-200 px-4 py-2.5 sm:px-5">
        <Skeleton className="h-3 w-20" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-20 rounded-lg" />
          <Skeleton className="h-8 w-16 rounded-lg" />
        </div>
      </div>
    </section>
  );
}
