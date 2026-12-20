import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ShieldCheck, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getCategoryById, getRelatedTools } from '../../registry/tools';
import type { ToolDefinition } from '../../types/tool';
import { IconTile, ToolRow } from './ToolCard';
import { HOWTO } from '../../content/howto';
import { GUIDES } from '../../content/guides';

interface ToolShellProps {
  tool: ToolDefinition;
  children: ReactNode;
}

export function ToolShell({ tool, children }: ToolShellProps) {
  const { isFavorite, toggleFavorite, recordToolVisit } = useApp();
  const category = getCategoryById(tool.category);
  const related = getRelatedTools(tool, 4);
  const fav = isFavorite(tool.id);
  const howto = HOWTO[tool.id];
  const guide = GUIDES.find((g) => g.toolIds[0] === tool.id) ?? GUIDES.find((g) => g.toolIds.includes(tool.id));

  useEffect(() => {
    recordToolVisit(tool.id);
  }, [tool.id, recordToolVisit]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 sm:space-y-6">
      {/* Breadcrumbs & Privacy */}
      <div className="no-print flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <nav aria-label="Breadcrumb" className="min-w-0 max-w-full">
          <ol className="flex min-w-0 flex-wrap items-center gap-x-1 gap-y-0.5 text-xs text-zinc-600 dark:text-zinc-400">
            <li className="shrink-0">
              <Link to="/" className="rounded hover:text-zinc-900 dark:hover:text-zinc-100">
                Home
              </Link>
            </li>
            {category && (
              <>
                <li aria-hidden="true" className="shrink-0">
                  <ChevronRight className="h-3.5 w-3.5" />
                </li>
                <li className="shrink-0">
                  <Link to={`/category/${category.id}`} className="rounded hover:text-zinc-900 dark:hover:text-zinc-100">
                    {category.name}
                  </Link>
                </li>
              </>
            )}
            <li aria-hidden="true" className="shrink-0">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li aria-current="page" className="min-w-0 max-w-full truncate font-medium text-zinc-900 dark:text-zinc-100">
              {tool.name}
            </li>
          </ol>
        </nav>

        <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            100% Local Processing<span className="hidden sm:inline"> &mdash; Files never leave your device</span>
          </span>
        </div>
      </div>

      {/* Tool Header */}
      <header className="no-print flex items-start gap-3 border-b border-zinc-200 pb-5 sm:gap-3.5 dark:border-zinc-800">
        <IconTile tool={tool} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h1 className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl dark:text-zinc-50">{tool.name}</h1>
            {tool.status === 'beta' && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                Beta
              </span>
            )}
          </div>
          <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{tool.description}</p>
        </div>

        <button
          type="button"
          onClick={() => toggleFavorite(tool.id)}
          aria-pressed={fav}
          aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
          className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors sm:px-3 ${
            fav
              ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-300'
              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
          }`}
        >
          <Star className={`h-4 w-4 ${fav ? 'fill-amber-400 text-amber-500' : ''}`} />
          <span className="hidden sm:inline">{fav ? 'Favorited' : 'Favorite'}</span>
        </button>
      </header>

      {/* Main Tool Workspace */}
      <section className="min-h-[380px] min-w-0">{children}</section>

      {howto && (
        <section className="no-print space-y-5 border-t border-zinc-200 pt-6 dark:border-zinc-800">
          <div>
            <h2 className="mb-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">How to use {tool.name}</h2>
            <ol className="list-decimal space-y-1 pl-5 text-sm text-zinc-700 dark:text-zinc-300">
              {howto.steps.map((st) => (
                <li key={st}>{st}</li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="mb-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Frequently asked questions</h2>
            <dl className="space-y-3 text-sm">
              {howto.faq.map((f) => (
                <div key={f.q}>
                  <dt className="font-medium text-zinc-900 dark:text-zinc-100">{f.q}</dt>
                  <dd className="mt-0.5 text-zinc-600 dark:text-zinc-400">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {guide && (
        <p className="no-print text-sm text-zinc-600 dark:text-zinc-400">
          Read the guide:{' '}
          <Link to={`/guides/${guide.slug}`} className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
            {guide.h1}
          </Link>
        </p>
      )}

      {/* Related Tools */}
      {related.length > 0 && (
        <section className="no-print border-t border-zinc-200 pt-6 dark:border-zinc-800">
          <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Related tools</h2>
          <div className="grid grid-cols-1 gap-x-3 gap-y-1 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((rel) => (
              <ToolRow key={rel.id} tool={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
