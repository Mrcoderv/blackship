import type { ReactNode } from 'react';
import { Button } from './Button';

export type DataTableColumn<T> = {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  align?: 'left' | 'right';
  className?: string;
};

type DataTableProps<T> = {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  minWidth?: number;
  ariaLabel?: string;
  /** Toolbar line above the table, e.g. "20 matching courses". Hidden if omitted. */
  summary?: ReactNode;
  hint?: string;
  /** Pagination footer. Hidden unless onPageChange is provided. */
  page?: number;
  pageCount?: number;
  onPageChange?: (page: number) => void;
  /** Makes whole rows clickable. Keep a real button inside the row for keyboard users. */
  onRowClick?: (row: T) => void;
  /** Highlights the row whose key matches (e.g. the one open in a drawer). */
  activeRowKey?: string | null;
};

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  minWidth = 900,
  ariaLabel,
  summary,
  hint,
  page = 1,
  pageCount = 1,
  onPageChange,
  onRowClick,
  activeRowKey,
}: DataTableProps<T>) {
  const last = columns.length - 1;
  const cellClass = (index: number, column: DataTableColumn<T>) =>
    [
      index === 0 || index === last ? 'px-5' : 'px-4',
      column.align === 'right' ? 'text-right' : '',
      column.className ?? '',
    ]
      .filter(Boolean)
      .join(' ');

  return (
    <section
      className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
      aria-label={ariaLabel}
    >
      {summary || hint ? (
        <div
          className={[
            'flex shrink-0 items-center border-b border-slate-200 px-4 py-2.5 sm:px-5',
            summary && hint ? 'justify-between' : summary ? 'justify-start' : 'justify-end',
          ].join(' ')}
        >
          {summary ? <p className="m-0 text-sm text-slate-500">{summary}</p> : null}
          {hint ? <span className="text-xs text-slate-400">{hint}</span> : null}
        </div>
      ) : null}

      <div className="min-h-0 flex-1 overflow-auto overscroll-contain [scrollbar-gutter:stable]">
        <table className="w-full border-separate border-spacing-0 text-left text-sm" style={{ minWidth }}>
          <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-600">
            <tr>
              {columns.map((column, index) => (
                <th
                  key={column.key}
                  scope="col"
                  className={`sticky top-0 z-10 border-b border-slate-200 bg-slate-50 py-2.5 ${cellClass(index, column)}`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => {
              const key = getRowKey(row);
              const active = activeRowKey === key;
              return (
              <tr
                key={key}
                aria-selected={onRowClick ? active : undefined}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                onKeyDown={
                  onRowClick
                    ? (event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          onRowClick(row);
                        }
                      }
                    : undefined
                }
                tabIndex={onRowClick ? 0 : undefined}
                className={[
                  'transition-colors',
                  onRowClick ? 'cursor-pointer focus-visible:outline-none focus-visible:bg-indigo-50/80 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/30' : '',
                  active ? 'bg-indigo-50/70' : 'hover:bg-slate-50/80',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {columns.map((column, index) => (
                  <td key={column.key} className={`py-2.5 align-middle ${cellClass(index, column)}`}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {onPageChange ? (
        <div className="flex shrink-0 items-center justify-between gap-4 border-t border-slate-200 px-4 py-2.5 sm:px-5">
          <p className="m-0 text-xs text-slate-500">
            Page {page} of {pageCount}
          </p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={page >= pageCount}
              onClick={() => onPageChange(page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
