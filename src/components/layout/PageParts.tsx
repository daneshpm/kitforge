import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Search, SearchX, X } from 'lucide-react';

export function PageHeader({
  icon,
  title,
  description,
  children,
}: {
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-zinc-200 pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-zinc-800">
      <div className="flex min-w-0 items-start gap-3.5">
        {icon}
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">{title}</h1>
          {description && <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{description}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
  label,
  className = '',
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  label: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && onChange('')}
        placeholder={placeholder}
        aria-label={label}
        className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 pl-9 pr-9 text-base text-zinc-900 outline-none transition-colors placeholder:text-zinc-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:py-2 sm:text-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-400"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear filter"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  hint,
  onReset,
  resetLabel = 'Clear search',
}: {
  title: string;
  hint?: string;
  onReset?: () => void;
  resetLabel?: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center dark:border-zinc-700 dark:bg-zinc-900/60">
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
        <SearchX className="h-5 w-5" />
      </div>
      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</p>
      {hint && <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">{hint}</p>}
      <div className="mt-4 flex items-center justify-center gap-2">
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            {resetLabel}
          </button>
        )}
        <Link
          to="/directory"
          className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          Browse all tools
        </Link>
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-6" role="status" aria-label="Loading">
      <div className="space-y-3">
        <div className="kf-skeleton h-7 w-56 rounded-lg" />
        <div className="kf-skeleton h-4 w-full max-w-md rounded-md" />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="kf-skeleton h-24 rounded-xl" />
        ))}
      </div>
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function ToolSkeleton({ name }: { name: string }) {
  return (
    <div
      role="status"
      className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="kf-skeleton h-40 rounded-xl" />
      <div className="kf-skeleton h-4 w-2/3 rounded-md" />
      <div className="kf-skeleton h-4 w-1/2 rounded-md" />
      <span className="sr-only">Loading {name}</span>
    </div>
  );
}
