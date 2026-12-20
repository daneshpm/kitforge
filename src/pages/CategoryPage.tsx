import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { TOOL_CATEGORIES, getCategoryById, getToolsByCategory, searchTools } from '../registry/tools';
import type { CategoryId } from '../types/tool';
import { DynamicIcon } from '../components/ui/IconMap';
import { ToolCard } from '../components/ui/ToolCard';
import { EmptyState, PageHeader, SearchField } from '../components/layout/PageParts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { CATEGORY_SEO } from '../content/seo';

export default function CategoryPage() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const [filter, setFilter] = useState('');

  const category = getCategoryById(categoryId ?? '');
  useDocumentTitle(
    category ? (CATEGORY_SEO[category.id] ? `${CATEGORY_SEO[category.id].title} | KitForge` : `${category.name} tools`) : 'Category not found',
    !!(category && CATEGORY_SEO[category.id]),
  );
  const tools = useMemo(() => (category ? getToolsByCategory(category.id as CategoryId) : []), [category]);

  const q = filter.trim();
  const filteredTools = useMemo(() => (q ? searchTools(q, tools) : tools), [tools, q]);

  if (!category) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Category not found</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">The requested tool category does not exist.</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <nav aria-label="Breadcrumb" className="text-xs text-zinc-600 dark:text-zinc-400">
        <Link to="/directory" className="rounded hover:text-zinc-900 dark:hover:text-zinc-100">
          All tools
        </Link>
        <span className="mx-1.5" aria-hidden="true">/</span>
        <span className="font-medium text-zinc-900 dark:text-zinc-100">{category.name}</span>
      </nav>

      <PageHeader
        icon={
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${category.accentClass}`}>
            <DynamicIcon name={category.iconName} className="h-6 w-6" />
          </div>
        }
        title={category.name}
        description={`${tools.length} tools. ${category.description}`}
      >
        <SearchField
          value={filter}
          onChange={setFilter}
          placeholder={`Filter ${category.name} tools`}
          label={`Filter ${category.name} tools`}
          className="w-full sm:w-64"
        />
      </PageHeader>

      {CATEGORY_SEO[category.id] && (
        <p className="max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{CATEGORY_SEO[category.id].intro}</p>
      )}

      <div className="kf-scroll-x -mx-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" aria-label="Other categories">
        {TOOL_CATEGORIES.map((c) => (
          <Link
            key={c.id}
            to={`/category/${c.id}`}
            aria-current={c.id === category.id ? 'page' : undefined}
            className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              c.id === category.id
                ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700'
            }`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {filteredTools.length === 0 ? (
        <EmptyState
          title={`No ${category.name} tools match "${q}"`}
          hint="Check the spelling or try a broader keyword."
          onReset={() => setFilter('')}
        />
      ) : (
        <>
          {q && (
            <p className="text-sm text-zinc-600 dark:text-zinc-400" aria-live="polite">
              {filteredTools.length} of {tools.length} tools
            </p>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} showCategory={false} query={q} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
