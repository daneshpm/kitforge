import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CornerDownLeft, Clock, Flame, Search, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  TOOL_CATEGORIES,
  TOOLS_REGISTRY,
  getCategoryById,
  getPopularTools,
  resolveTools,
  searchTools,
} from '../../registry/tools';
import type { CategoryId } from '../../types/tool';
import { Highlight } from '../home/Highlight';
import { IconTile } from './ToolCard';

export function SearchModal() {
  const { searchOpen } = useApp();
  // Mount the panel only while open so its state (query, selection) resets every time.
  return searchOpen ? <SearchPanel /> : null;
}

const CHIP_BASE =
  'shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500';
const CHIP_ON = 'bg-indigo-600 text-white dark:bg-indigo-500 dark:text-white';
const CHIP_OFF = 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700';

function SearchPanel() {
  const { setSearchOpen, recents } = useApp();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQueryState] = useState('');
  const [selectedCategory, setCategoryState] = useState<CategoryId | 'all'>('all');
  const [activeIndex, setActiveIndex] = useState(0);

  const setQuery = (value: string) => {
    setQueryState(value);
    setActiveIndex(0);
  };
  const setSelectedCategory = (value: CategoryId | 'all') => {
    setCategoryState(value);
    setActiveIndex(0);
  };

  useEffect(() => {
    inputRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const q = query.trim();
  const showingRecents = !q && selectedCategory === 'all' && recents.length > 0;

  const results = useMemo(() => {
    const pool = selectedCategory === 'all' ? TOOLS_REGISTRY : TOOLS_REGISTRY.filter((t) => t.category === selectedCategory);
    if (q) return searchTools(q, pool, 30);
    if (showingRecents) return resolveTools(recents.map((r) => r.id)).slice(0, 8);
    const popular = getPopularTools(10, selectedCategory === 'all' ? undefined : selectedCategory);
    return popular.length > 0 ? popular : pool.slice(0, 10);
  }, [q, selectedCategory, recents, showingRecents]);

  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView?.({ block: 'nearest' });
  }, [activeIndex, results]);

  const openResult = (route: string) => {
    setSearchOpen(false);
    navigate(route);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setSearchOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      openResult(results[activeIndex].route);
    }
  };

  const heading = q
    ? `${results.length}${results.length === 30 ? '+' : ''} result${results.length === 1 ? '' : 's'}`
    : showingRecents
      ? 'Recently used'
      : 'Popular tools';

  return (
    <div
      className="kf-fade fixed inset-0 z-[70] flex items-stretch justify-center bg-zinc-950/60 backdrop-blur-xs sm:items-start sm:p-4 sm:pt-[10vh]"
      onClick={() => setSearchOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search tools"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        className="kf-pop-in flex h-full w-full flex-col overflow-hidden bg-white sm:h-auto sm:max-w-2xl sm:rounded-2xl sm:border sm:border-zinc-200 sm:shadow-2xl dark:bg-zinc-900 sm:dark:border-zinc-800"
      >
        <div className="flex items-center gap-2 border-b border-zinc-200 px-3 py-2.5 sm:px-4 sm:py-3 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="rounded-lg p-1.5 text-zinc-600 hover:bg-zinc-100 sm:hidden dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <Search className="hidden h-4 w-4 shrink-0 text-zinc-500 sm:block" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools by name, format, or keyword (e.g. pdf, json, compress)..."
            aria-label="Search tools"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            className="min-w-0 flex-1 bg-transparent text-base text-zinc-900 placeholder-zinc-500 outline-none sm:text-sm dark:text-zinc-100 dark:placeholder-zinc-400"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <kbd className="hidden rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 sm:inline dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
            ESC
          </kbd>
        </div>

        <div className="kf-scroll-x flex items-center gap-1.5 overflow-x-auto border-b border-zinc-100 px-3 py-2 sm:px-4 dark:border-zinc-800/80">
          <button type="button" onClick={() => setSelectedCategory('all')} className={`${CHIP_BASE} ${selectedCategory === 'all' ? CHIP_ON : CHIP_OFF}`}>
            All
          </button>
          {TOOL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`${CHIP_BASE} ${selectedCategory === cat.id ? CHIP_ON : CHIP_OFF}`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 sm:max-h-[52vh] sm:flex-none">
          <div className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {showingRecents ? <Clock className="h-3 w-3" /> : !q ? <Flame className="h-3 w-3" /> : null}
            {heading}
          </div>

          {results.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">No tools match &ldquo;{q}&rdquo;</p>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                Try a file format (png, csv), an action (merge, compress) or clear the category filter.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                {['pdf', 'image', 'json', 'qr'].map((s) => (
                  <button key={s} type="button" onClick={() => setQuery(s)} className={`${CHIP_BASE} ${CHIP_OFF}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div role="listbox" aria-label="Search results" className="space-y-0.5">
              {results.map((tool, index) => {
                const cat = getCategoryById(tool.category);
                const isActive = index === activeIndex;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    data-active={isActive}
                    onMouseMove={() => index !== activeIndex && setActiveIndex(index)}
                    onClick={() => openResult(tool.route)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${
                      isActive ? 'bg-indigo-50 dark:bg-indigo-950/50' : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/60'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <IconTile tool={tool} />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          <Highlight text={tool.name} query={q} />
                        </div>
                        <div className="truncate text-xs text-zinc-600 dark:text-zinc-400">
                          <Highlight text={tool.description} query={q} />
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {cat && (
                        <span className="hidden rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700 sm:inline dark:bg-zinc-800 dark:text-zinc-300">
                          {cat.name}
                        </span>
                      )}
                      {isActive && <CornerDownLeft className="hidden h-3.5 w-3.5 text-indigo-600 sm:block dark:text-indigo-300" />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="hidden items-center justify-between border-t border-zinc-100 bg-zinc-50 px-4 py-2 text-[11px] text-zinc-600 sm:flex dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          <div className="flex items-center gap-3">
            <span>&uarr;&darr; Navigate</span>
            <span>&crarr; Open</span>
            <span>Esc Close</span>
          </div>
          <span>{TOOLS_REGISTRY.length} local tools</span>
        </div>
      </div>
    </div>
  );
}
