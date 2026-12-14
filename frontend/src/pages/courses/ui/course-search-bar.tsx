import * as React from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { Button } from '@/shared/ui';

export type DirectoryScope = 'universities' | 'courses';

interface CourseSearchBarProps {
  scope: DirectoryScope;
  onScopeChange: (scope: DirectoryScope) => void;
  query: string;
  onQueryChange: (value: string) => void;
  onSubmit: (value: string) => void;
  totalCoursesCount?: number;
  popularSubjects?: string[];
  activeSubject?: string;
  onSelectSubject?: (subject: string) => void;
}

const DEFAULT_SUBJECTS = [
  'Computing',
  'Data science',
  'Business',
  'Engineering',
];

export const CourseSearchBar: React.FC<CourseSearchBarProps> = ({
  scope,
  onScopeChange,
  query,
  onQueryChange,
  onSubmit,
  totalCoursesCount = 1038,
  popularSubjects = DEFAULT_SUBJECTS,
  activeSubject,
  onSelectSubject,
}) => {
  const inputId = React.useId();

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSubmit(query);
  };

  return (
    <section
      aria-labelledby="courses-hero-title"
      className="relative overflow-hidden rounded-[22px] border border-slate-200 bg-white px-6 py-8 shadow-sm sm:px-10 sm:py-10 lg:px-12"
    >
      {/* Subtle circular watermarks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -top-36 h-[420px] w-[420px] rounded-full border-[36px] border-slate-50"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-4 top-14 h-[250px] w-[250px] rounded-full border border-slate-100"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 right-28 h-[340px] w-[340px] rounded-full bg-brand-tint blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[36%] top-10 h-1.5 w-1.5 rounded-full bg-indigo-200"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 right-[18%] h-2 w-2 rounded-full bg-slate-200"
      />

      <div className="relative z-10 max-w-[880px]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-600">
          Directory <span aria-hidden="true">·</span> Courses
        </p>

        <h1
          id="courses-hero-title"
          className="mt-2 max-w-2xl text-[1.7rem] font-bold leading-tight tracking-[-0.03em] text-slate-900 sm:text-[2.35rem]"
        >
          Find the right program, then compare.
        </h1>

        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-500 sm:text-[15px]">
          Search {totalCoursesCount.toLocaleString()} courses by subject, level or
          university. Tick two or more to compare tuition and intakes side by
          side.
        </p>

        <form
          onSubmit={handleFormSubmit}
          role="search"
          className="mt-6 flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm sm:flex-row sm:items-center"
        >
          <div
            role="tablist"
            aria-label="Directory type"
            className="inline-flex shrink-0 items-center rounded-xl bg-slate-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'universities'}
              onClick={() => onScopeChange('universities')}
              className={[
                'cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm',
                scope === 'universities'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900',
              ].join(' ')}
            >
              Universities
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'courses'}
              onClick={() => onScopeChange('courses')}
              className={[
                'cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm',
                scope === 'courses'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900',
              ].join(' ')}
            >
              Courses
            </button>
          </div>

          <div className="flex min-w-0 flex-1 items-center gap-1 rounded-xl px-2 sm:px-3">
            <Search
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-slate-400"
            />
            <label className="sr-only" htmlFor={inputId}>
              Search the courses directory
            </label>
            <input
              id={inputId}
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={
                scope === 'courses'
                  ? 'Search courses, subjects, or universities...'
                  : 'Search universities or locations...'
              }
              className="w-full min-w-0 bg-transparent px-2.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                aria-label="Clear search"
                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-700"
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            rightIcon={<ArrowRight className="h-4 w-4" />}
            className="shrink-0 sm:px-7"
          >
            Search
          </Button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs text-slate-500">
            Popular subjects
          </span>
          {popularSubjects.map((subject) => {
            const isActive =
              activeSubject?.toLowerCase() === subject.toLowerCase() ||
              query.trim().toLowerCase() === subject.toLowerCase();

            return (
              <button
                key={subject}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  onQueryChange(subject);
                  onSelectSubject?.(subject);
                  onSubmit(subject);
                }}
                className={[
                  'cursor-pointer rounded-full border px-3.5 py-1 text-xs font-medium transition-colors',
                  isActive
                    ? 'border-brand bg-brand text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50',
                ].join(' ')}
              >
                {subject}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
