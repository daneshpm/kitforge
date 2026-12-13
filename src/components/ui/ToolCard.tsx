import { Link } from 'react-router-dom';
import { Flame, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getCategoryById } from '../../registry/tools';
import type { ToolDefinition } from '../../types/tool';
import { Highlight } from '../home/Highlight';
import { DynamicIcon } from './IconMap';

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500';
const FALLBACK_ACCENT = 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40';

/** Category-coloured rounded icon tile. */
export function IconTile({
  tool,
  size = 'md',
}: {
  tool: Pick<ToolDefinition, 'category' | 'iconName'>;
  size?: 'sm' | 'md' | 'lg';
}) {
  const accent = getCategoryById(tool.category)?.accentClass ?? FALLBACK_ACCENT;
  const dims = size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-11 w-11 rounded-xl' : 'h-9 w-9 rounded-[10px]';
  const icon = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-5 w-5' : 'h-[18px] w-[18px]';
  return (
    <span className={`flex shrink-0 items-center justify-center ${dims} ${accent}`} aria-hidden="true">
      <DynamicIcon name={tool.iconName} className={icon} />
    </span>
  );
}

function FavButton({ tool, className = '' }: { tool: ToolDefinition; className?: string }) {
  const { isFavorite, toggleFavorite } = useApp();
  const fav = isFavorite(tool.id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(tool.id);
      }}
      aria-pressed={fav}
      aria-label={fav ? `Remove ${tool.name} from favorites` : `Favorite ${tool.name}`}
      className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${FOCUS} ${
        fav
          ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40'
          : 'text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200'
      } ${className}`}
    >
      <Star className={`h-4 w-4 ${fav ? 'fill-amber-400' : ''}`} />
    </button>
  );
}

export function PopularChip() {
  return (
    <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-orange-50 px-1.5 py-0.5 text-[10px] font-semibold text-orange-700 dark:bg-orange-950/50 dark:text-orange-300">
      <Flame className="h-2.5 w-2.5" />
      Popular
    </span>
  );
}

/** Standard card: used for directory/category grids and featured sections. */
export function ToolCard({
  tool,
  showCategory = true,
  query = '',
  badges = true,
}: {
  tool: ToolDefinition;
  showCategory?: boolean;
  query?: string;
  badges?: boolean;
}) {
  const category = getCategoryById(tool.category);

  return (
    <div className="group relative flex min-w-0 flex-col rounded-xl border border-zinc-200 bg-white p-3.5 transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-px hover:border-indigo-300 hover:shadow-sm motion-reduce:transform-none dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-700/80">
      <div className="flex items-start gap-3">
        <IconTile tool={tool} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="min-w-0 truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              <Link
                to={tool.route}
                className={`rounded after:absolute after:inset-0 after:rounded-xl group-hover:text-indigo-700 dark:group-hover:text-indigo-300 ${FOCUS}`}
              >
                <Highlight text={tool.name} query={query} />
              </Link>
            </h3>
            {badges && tool.popular && <PopularChip />}
            {tool.status === 'beta' && (
              <span className="shrink-0 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                Beta
              </span>
            )}
          </div>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            <Highlight text={tool.description} query={query} />
          </p>
        </div>
        <FavButton tool={tool} className="-mr-1 -mt-1" />
      </div>
      {showCategory && category && (
        <div className="mt-3 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">{category.name}</div>
      )}
    </div>
  );
}

/** Compact single-line row for dense lists. */
export function ToolRow({
  tool,
  showCategory = false,
  showDescription = true,
  badges = true,
}: {
  tool: ToolDefinition;
  showCategory?: boolean;
  showDescription?: boolean;
  badges?: boolean;
}) {
  const category = getCategoryById(tool.category);
  return (
    <div className="group relative flex min-w-0 items-center gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800/70">
      <IconTile tool={tool} />
      <div className="min-w-0 flex-1">
        <Link
          to={tool.route}
          className={`block truncate rounded text-sm font-medium text-zinc-900 after:absolute after:inset-0 after:rounded-xl dark:text-zinc-100 ${FOCUS}`}
        >
          {tool.name}
        </Link>
        {(showDescription || showCategory) && (
          <p className="truncate text-xs text-zinc-600 dark:text-zinc-400">
            {showCategory && category ? category.name : tool.description}
          </p>
        )}
      </div>
      {badges && tool.popular && <PopularChip />}
      <FavButton tool={tool} className="opacity-0 focus-visible:opacity-100 group-hover:opacity-100 max-lg:opacity-100" />
    </div>
  );
}

/** Square-ish quick action tile. */
export function ToolTile({ tool }: { tool: ToolDefinition }) {
  return (
    <Link
      to={tool.route}
      className={`group flex min-w-0 items-center gap-2.5 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 transition-[border-color,box-shadow] duration-150 hover:border-indigo-300 hover:shadow-xs dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-700/80 ${FOCUS}`}
    >
      <IconTile tool={tool} size="sm" />
      <span className="min-w-0 truncate text-[13px] font-medium text-zinc-800 dark:text-zinc-200">{tool.name}</span>
    </Link>
  );
}
