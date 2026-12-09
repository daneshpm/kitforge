import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ShieldCheck, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getCategoryById, getRelatedTools } from '../../registry/tools';
import type { ToolDefinition } from '../../types/tool';
import { DynamicIcon } from './IconMap';

interface ToolShellProps {
  tool: ToolDefinition;
  children: ReactNode;
}

export function ToolShell({ tool, children }: ToolShellProps) {
  const { isFavorite, toggleFavorite, recordToolVisit } = useApp();
  const category = getCategoryById(tool.category);
  const related = getRelatedTools(tool, 4);
  const fav = isFavorite(tool.id);

  useEffect(() => {
    recordToolVisit(tool.id);
  }, [tool.id, recordToolVisit]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      {/* Breadcrumbs & Privacy */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          <Link to="/" className="hover:text-zinc-900 dark:hover:text-zinc-100">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          {category && (
            <>
              <Link to={`/category/${category.id}`} className="hover:text-zinc-900 dark:hover:text-zinc-100">
                {category.name}
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
            </>
          )}
          <span className="font-medium text-zinc-900 dark:text-zinc-100">{tool.name}</span>
        </nav>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>100% Local Processing — Files never leave your device</span>
        </div>
      </div>

      {/* Tool Header */}
      <header className="no-print flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 pb-5 dark:border-zinc-800">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/70 dark:bg-indigo-950/50 dark:text-indigo-400 dark:ring-indigo-800/60">
            <DynamicIcon name={tool.iconName} className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl dark:text-zinc-50">
                {tool.name}
              </h1>
              {tool.status === 'beta' && (
                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  Beta
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{tool.description}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => toggleFavorite(tool.id)}
          aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
            fav
              ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-300'
              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
          }`}
        >
          <Star className={`h-3.5 w-3.5 ${fav ? 'fill-amber-400 text-amber-500' : ''}`} />
          {fav ? 'Favorited' : 'Favorite'}
        </button>
      </header>

      {/* Main Tool Workspace */}
      <section className="min-h-[380px]">{children}</section>

      {/* Related Tools */}
      {related.length > 0 && (
        <section className="no-print border-t border-zinc-200 pt-6 dark:border-zinc-800">
          <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Related Tools</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((rel) => (
              <Link
                key={rel.id}
                to={rel.route}
                className="group flex items-start gap-3 rounded-xl border border-zinc-200 bg-white p-3.5 transition-all hover:border-indigo-300 hover:shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-indigo-700"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700 group-hover:bg-indigo-50 group-hover:text-indigo-600 dark:bg-zinc-800 dark:text-zinc-300 dark:group-hover:bg-indigo-950/60 dark:group-hover:text-indigo-400">
                  <DynamicIcon name={rel.iconName} className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">{rel.name}</div>
                  <div className="line-clamp-1 text-xs text-zinc-500 dark:text-zinc-400">{rel.description}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
