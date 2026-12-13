import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { TOOL_CATEGORIES, TOOLS_REGISTRY, getToolsByCategory, searchTools } from '../registry/tools';
import { DynamicIcon } from '../components/ui/IconMap';
import { ToolCard } from '../components/ui/ToolCard';
import { EmptyState, PageHeader, SearchField } from '../components/layout/PageParts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function DirectoryPage() {
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string>(TOOL_CATEGORIES[0].id);
  useDocumentTitle('All tools');

  const q = query.trim();
  const ranked = useMemo(() => (q ? searchTools(q) : []), [q]);
  const groups = useMemo(() => TOOL_CATEGORIES.map((category) => ({ category, tools: getToolsByCategory(category.id) })), []);

  // Scroll-spy for the sticky category jump bar.
  useEffect(() => {
    if (q) return;
    const els = TOOL_CATEGORIES.map((c) => document.getElementById(`cat-${c.id}`)).filter((e): e is HTMLElement => Boolean(e));
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id.replace('cat-', ''));
      },
      { rootMargin: '-120px 0px -65% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [q]);

  const jump = (id: string) => {
    setActiveId(id);
    const el = document.getElementById(`cat-${id}`);
    if (el) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader
        title="All tools"
        description={`${TOOLS_REGISTRY.length} browser utilities across ${TOOL_CATEGORIES.length} categories. Everything runs locally.`}
      >
        <SearchField value={query} onChange={setQuery} placeholder="Filter all tools" label="Filter all tools" className="w-full sm:w-72" />
      </PageHeader>

      {!q && (
        <div className="sticky top-14 z-20 -mx-4 border-b border-zinc-200 bg-zinc-50/90 px-4 py-2 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 dark:border-zinc-800 dark:bg-zinc-950/90">
          <div className="kf-scroll-x flex gap-1.5 overflow-x-auto" aria-label="Jump to category">
            {groups.map(({ category, tools }) => {
              const on = activeId === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => jump(category.id)}
                  aria-current={on ? 'true' : undefined}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    on
                      ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  {category.name}
                  <span className={`tabular-nums ${on ? 'text-indigo-100' : 'text-zinc-500 dark:text-zinc-400'}`}>{tools.length}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {q ? (
        ranked.length === 0 ? (
          <EmptyState
            title={`No tools match "${q}"`}
            hint="Try a file format (png, csv), an action (merge, compress) or a shorter keyword."
            onReset={() => setQuery('')}
          />
        ) : (
          <section className="space-y-3">
            <p className="text-sm text-zinc-600 dark:text-zinc-400" aria-live="polite">
              {ranked.length} result{ranked.length === 1 ? '' : 's'} for &ldquo;{q}&rdquo;
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ranked.map((tool) => (
                <ToolCard key={tool.id} tool={tool} query={q} />
              ))}
            </div>
          </section>
        )
      ) : (
        <div className="space-y-10">
          {groups.map(({ category, tools }) => (
            <section key={category.id} id={`cat-${category.id}`} className="scroll-mt-32 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <Link to={`/category/${category.id}`} className="group flex min-w-0 items-center gap-2.5 rounded-lg">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${category.accentClass}`}>
                    <DynamicIcon name={category.iconName} className="h-4 w-4" />
                  </span>
                  <h2 className="truncate text-lg font-bold text-zinc-900 group-hover:text-indigo-700 dark:text-zinc-100 dark:group-hover:text-indigo-300">
                    {category.name}
                  </h2>
                  <span className="rounded-full bg-zinc-200/70 px-2 py-0.5 text-xs font-medium tabular-nums text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {tools.length}
                  </span>
                </Link>
                <Link to={`/category/${category.id}`} className="shrink-0 rounded text-xs font-medium text-indigo-700 hover:underline dark:text-indigo-300">
                  Open category
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {tools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} showCategory={false} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
