import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Grid2x2, Home, Search, Settings, ShieldCheck, X } from 'lucide-react';
import {
  TOOL_CATEGORIES,
  TOOLS_REGISTRY,
  categoryForPath,
  getCategoryById,
  getToolsByCategory,
  searchTools,
} from '../../registry/tools';
import type { CategoryId } from '../../types/tool';
import { DynamicIcon } from '../ui/IconMap';

const NAV_BASE =
  'flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500';
const NAV_ACTIVE = 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300';
const NAV_IDLE = 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/70';

/** Height-animated container. Children are only mounted while open (or closing). */
function Collapse({ open, children }: { open: boolean; children: ReactNode }) {
  const [mounted, setMounted] = useState(open);
  const [entered, setEntered] = useState(open);
  if (open && !mounted) setMounted(true);
  useEffect(() => {
    if (open) {
      const raf = requestAnimationFrame(() => requestAnimationFrame(() => setEntered(true)));
      return () => {
        cancelAnimationFrame(raf);
        setEntered(false);
      };
    }
    const timer = window.setTimeout(() => setMounted(false), 220);
    return () => window.clearTimeout(timer);
  }, [open]);
  const shown = open && entered;
  if (!mounted) return null;
  return (
    <div
      className={`kf-collapse grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
        shown ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
      }`}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation();
  const activeCat = categoryForPath(pathname);
  const [openCat, setOpenCat] = useState<CategoryId | null>(activeCat ?? null);
  const [filter, setFilter] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  // Expand the category of the current route (accordion: one open at a time).
  const [syncedCat, setSyncedCat] = useState(activeCat);
  if (syncedCat !== activeCat) {
    setSyncedCat(activeCat);
    setOpenCat(activeCat ?? null);
  }

  // Keep the active tool visible within the sidebar's own scroll area.
  useEffect(() => {
    const t = window.setTimeout(() => {
      listRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView?.({ block: 'nearest' });
    }, 240);
    return () => window.clearTimeout(t);
  }, [pathname, openCat]);

  const q = filter.trim();
  const matches = useMemo(() => (q ? searchTools(q, TOOLS_REGISTRY, 40) : []), [q]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="space-y-3 px-3 pb-2 pt-3">
        <nav aria-label="Primary" className="space-y-0.5">
          <NavLink to="/" end onClick={onNavigate} className={({ isActive }) => `${NAV_BASE} ${isActive ? NAV_ACTIVE : NAV_IDLE}`}>
            <Home className="h-4 w-4" />
            Home
          </NavLink>
          <NavLink to="/directory" onClick={onNavigate} className={({ isActive }) => `${NAV_BASE} ${isActive ? NAV_ACTIVE : NAV_IDLE}`}>
            <Grid2x2 className="h-4 w-4" />
            All tools
            <span className="ml-auto text-[11px] font-normal tabular-nums text-zinc-500 dark:text-zinc-400">
              {TOOLS_REGISTRY.length}
            </span>
          </NavLink>
          <NavLink to="/settings" onClick={onNavigate} className={({ isActive }) => `${NAV_BASE} ${isActive ? NAV_ACTIVE : NAV_IDLE}`}>
            <Settings className="h-4 w-4" />
            Settings &amp; data
          </NavLink>
        </nav>

        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setFilter('')}
            placeholder="Filter tools"
            aria-label="Filter sidebar tools"
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-1.5 pl-8 pr-7 text-base text-zinc-900 outline-none placeholder:text-zinc-500 focus:border-indigo-500 lg:text-xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
          {filter && (
            <button
              type="button"
              onClick={() => setFilter('')}
              aria-label="Clear filter"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div ref={listRef} className="kf-thin-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-3">
        {q ? (
          <div className="space-y-0.5 pt-1">
            <div className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {matches.length === 0 ? 'No matches' : `${matches.length}${matches.length === 40 ? '+' : ''} matches`}
            </div>
            {matches.map((t) => (
              <NavLink
                key={t.id}
                to={t.route}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-[13px] ${isActive ? NAV_ACTIVE : NAV_IDLE}`
                }
              >
                <span className="truncate">{t.name}</span>
                <span className="shrink-0 text-[10px] text-zinc-500 dark:text-zinc-400">
                  {getCategoryById(t.category)?.name}
                </span>
              </NavLink>
            ))}
          </div>
        ) : (
          <div>
            <div className="px-2.5 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Categories
            </div>
            <div className="space-y-0.5">
              {TOOL_CATEGORIES.map((cat) => {
                const tools = getToolsByCategory(cat.id);
                const open = openCat === cat.id;
                const onCatPage = pathname === `/category/${cat.id}`;
                return (
                  <div key={cat.id}>
                    <div
                      className={`flex items-center rounded-lg transition-colors ${
                        onCatPage ? NAV_ACTIVE : 'hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
                      }`}
                    >
                      <Link
                        to={`/category/${cat.id}`}
                        onClick={onNavigate}
                        aria-current={onCatPage ? 'page' : undefined}
                        className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                          onCatPage || activeCat === cat.id ? 'text-indigo-700 dark:text-indigo-300' : 'text-zinc-700 dark:text-zinc-300'
                        }`}
                      >
                        <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${cat.accentClass}`}>
                          <DynamicIcon name={cat.iconName} className="h-3 w-3" />
                        </span>
                        <span className="truncate">{cat.name}</span>
                        <span className="ml-auto text-[11px] font-normal tabular-nums text-zinc-500 dark:text-zinc-400">
                          {tools.length}
                        </span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setOpenCat(open ? null : cat.id)}
                        aria-expanded={open}
                        aria-label={`${open ? 'Collapse' : 'Expand'} ${cat.name} tools`}
                        className="mr-0.5 rounded-md p-1.5 text-zinc-500 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:hover:text-zinc-100"
                      >
                        <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                    <Collapse open={open}>
                      <div className="ml-[18px] mt-0.5 space-y-px border-l border-zinc-200 pb-1 pl-2 dark:border-zinc-800">
                        {tools.map((t) => (
                          <NavLink
                            key={t.id}
                            to={t.route}
                            onClick={onNavigate}
                            className={({ isActive }) =>
                              `block truncate rounded-md px-2 py-1 text-xs transition-colors ${
                                isActive
                                  ? 'bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-200'
                              }`
                            }
                          >
                            {t.name}
                          </NavLink>
                        ))}
                      </div>
                    </Collapse>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="mx-3 mb-3 mt-1 flex items-start gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-2.5 dark:border-zinc-800 dark:bg-zinc-900">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <p className="text-[11px] leading-snug text-zinc-600 dark:text-zinc-400">
          <span className="font-semibold text-zinc-800 dark:text-zinc-200">Zero uploads.</span> Everything runs in your browser.
        </p>
      </div>
    </div>
  );
}
