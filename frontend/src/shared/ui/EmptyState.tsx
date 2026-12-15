import type { ReactNode } from 'react';

type EmptyStateProps = {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  /** Visual tone for borders / icon plate. */
  tone?: 'neutral' | 'danger';
  className?: string;
  role?: 'status' | 'alert';
};

export function EmptyState({
  icon,
  title,
  description,
  action,
  tone = 'neutral',
  className = '',
  role = 'status',
}: EmptyStateProps) {
  const plate =
    tone === 'danger'
      ? 'bg-red-50 text-red-600'
      : 'bg-indigo-50 text-brand';

  const border =
    tone === 'danger' ? 'border-red-200' : 'border-slate-200';

  return (
    <div
      role={role}
      className={[
        'flex flex-col items-center justify-center rounded-xl border bg-white px-6 py-14 text-center shadow-sm',
        border,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {icon ? (
        <div
          className={`mb-4 grid h-12 w-12 place-items-center rounded-2xl ${plate}`}
          aria-hidden="true"
        >
          {icon}
        </div>
      ) : null}
      <h2 className="m-0 text-base font-semibold tracking-tight text-slate-900">{title}</h2>
      {description ? (
        <p className="mb-0 mt-1.5 max-w-sm text-sm leading-relaxed text-slate-500">{description}</p>
      ) : null}
      {action ? <div className="mt-5 flex flex-wrap items-center justify-center gap-2">{action}</div> : null}
    </div>
  );
}
