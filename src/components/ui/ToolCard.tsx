import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getCategoryById } from '../../registry/tools';
import type { ToolDefinition } from '../../types/tool';
import { DynamicIcon } from './IconMap';

export function ToolCard({
  tool,
  showCategory = true,
}: {
  tool: ToolDefinition;
  showCategory?: boolean;
}) {
  const { isFavorite, toggleFavorite } = useApp();
  const fav = isFavorite(tool.id);
  const category = getCategoryById(tool.category);

  return (
    <div className="group relative flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 transition-all hover:border-indigo-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-indigo-700/80">
      <div>
        <div className="mb-3 flex items-start justify-between gap-2">
          <Link
            to={tool.route}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 transition-colors group-hover:bg-indigo-50 group-hover:text-indigo-600 dark:bg-zinc-800 dark:text-zinc-300 dark:group-hover:bg-indigo-950/60 dark:group-hover:text-indigo-400"
          >
            <DynamicIcon name={tool.iconName} className="h-5 w-5" />
          </Link>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleFavorite(tool.id);
            }}
            aria-label={fav ? `Remove ${tool.name} from favorites` : `Favorite ${tool.name}`}
            className={`rounded-lg p-1.5 transition-colors ${
              fav
                ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40'
                : 'text-zinc-300 hover:bg-zinc-100 hover:text-zinc-500 dark:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-400'
            }`}
          >
            <Star className={`h-4 w-4 ${fav ? 'fill-amber-400' : ''}`} />
          </button>
        </div>

        <Link to={tool.route} className="block">
          <h3 className="text-sm font-semibold text-zinc-900 group-hover:text-indigo-600 dark:text-zinc-100 dark:group-hover:text-indigo-400">
            {tool.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            {tool.description}
          </p>
        </Link>
      </div>

      {showCategory && category && (
        <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5 dark:border-zinc-800/80">
          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">{category.name}</span>
          <span className="text-[11px] font-medium text-indigo-600 opacity-0 transition-opacity group-hover:opacity-100 dark:text-indigo-400">
            Open →
          </span>
        </div>
      )}
    </div>
  );
}
