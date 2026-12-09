import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { TOOL_CATEGORIES, TOOLS_REGISTRY, getToolsByCategory } from '../registry/tools';
import { DynamicIcon } from '../components/ui/IconMap';
import { ToolCard } from '../components/ui/ToolCard';

export default function DirectoryPage() {
  const [query, setQuery] = useState('');

  const filteredByCat = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOL_CATEGORIES.map((cat) => {
      const catTools = getToolsByCategory(cat.id).filter(
        (t) =>
          !q ||
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.includes(q))
      );
      return { category: cat, tools: catTools };
    }).filter((group) => group.tools.length > 0);
  }, [query]);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Tool Directory</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            All {TOOLS_REGISTRY.length} functional browser utilities organized across {TOOL_CATEGORIES.length} categories.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter directory..."
            className="w-full rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>
      </div>

      {filteredByCat.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 bg-white py-12 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
          No tools found matching "{query}".
        </div>
      ) : (
        <div className="space-y-10">
          {filteredByCat.map(({ category, tools }) => (
            <section key={category.id} className="space-y-4">
              <div className="flex items-center justify-between">
                <Link to={`/category/${category.id}`} className="group flex items-center gap-2.5">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${category.accentClass}`}>
                    <DynamicIcon name={category.iconName} className="h-4 w-4" />
                  </div>
                  <h2 className="text-lg font-bold text-zinc-900 group-hover:text-indigo-600 dark:text-zinc-100 dark:group-hover:text-indigo-400">
                    {category.name}
                  </h2>
                  <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                    {tools.length}
                  </span>
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
