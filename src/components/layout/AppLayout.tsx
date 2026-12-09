import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Compass,
  Grid2x2,
  Home,
  Menu,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TOOL_CATEGORIES, TOOLS_REGISTRY, getToolsByCategory } from '../../registry/tools';
import { DynamicIcon } from '../ui/IconMap';
import { SearchModal } from '../ui/SearchModal';

export function KitForgeLogo() {
  return (
    <svg viewBox="0 0 32 32" fill="none" className="h-7 w-7 shrink-0" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#4F46E5" />
      <path d="M9 10.5C9 9.67157 9.67157 9 10.5 9H15.5V15.5H9V10.5Z" fill="white" fillOpacity="0.95" />
      <path d="M16.5 9H21.5C22.3284 9 23 9.67157 23 10.5V15.5H16.5V9Z" fill="white" fillOpacity="0.55" />
      <path d="M9 16.5H15.5V23H10.5C9.67157 23 9 22.3284 9 21.5V16.5Z" fill="white" fillOpacity="0.7" />
      <path d="M16.5 16.5H23V21.5C23 22.3284 22.3284 23 21.5 23H16.5V16.5Z" fill="white" />
    </svg>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  const { resolvedTheme, toggleTheme, setSearchOpen } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({
    images: true,
    pdf: true,
    developer: true,
  });
  const location = useLocation();

  const toggleCat = (id: string) => {
    setExpandedCats((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between py-4">
      <div className="space-y-5 px-3">
        {/* Primary Links */}
        <div className="space-y-0.5">
          <NavLink
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/70'
              }`
            }
          >
            <Home className="h-4 w-4" />
            Home
          </NavLink>
          <NavLink
            to="/directory"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/70'
              }`
            }
          >
            <Grid2x2 className="h-4 w-4" />
            All Tools ({TOOLS_REGISTRY.length})
          </NavLink>
          <NavLink
            to="/settings"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/70'
              }`
            }
          >
            <Settings className="h-4 w-4" />
            Settings & Data
          </NavLink>
        </div>

        {/* Expandable Categories */}
        <div>
          <div className="mb-2 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Categories
          </div>
          <div className="space-y-0.5">
            {TOOL_CATEGORIES.map((cat) => {
              const tools = getToolsByCategory(cat.id);
              const isExpanded = Boolean(expandedCats[cat.id]) || location.pathname.includes(cat.id);
              return (
                <div key={cat.id}>
                  <div className="flex items-center justify-between rounded-lg pr-1 hover:bg-zinc-100 dark:hover:bg-zinc-800/60">
                    <Link
                      to={`/category/${cat.id}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex flex-1 items-center gap-2.5 px-2.5 py-1.5 text-sm font-medium ${
                        location.pathname === `/category/${cat.id}`
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      <DynamicIcon name={cat.iconName} className="h-4 w-4 shrink-0 text-zinc-500 dark:text-zinc-400" />
                      <span className="truncate">{cat.name}</span>
                      <span className="ml-auto text-[11px] text-zinc-400">{tools.length}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleCat(cat.id)}
                      aria-label={`Toggle ${cat.name} tools`}
                      className="rounded p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                    >
                      {isExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="ml-4 mt-0.5 space-y-0.5 border-l border-zinc-200 pl-2.5 dark:border-zinc-800">
                      {tools.map((t) => (
                        <NavLink
                          key={t.id}
                          to={t.route}
                          onClick={() => setMobileMenuOpen(false)}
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
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sidebar Privacy Card */}
      <div className="mx-3 mt-6 rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          Zero Server Uploads
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
          All processing runs locally in your browser using Canvas, Web Crypto, and WebAssembly.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <SearchModal />

      {/* Top Navigation */}
      <header className="no-print sticky top-0 z-30 border-b border-zinc-200 bg-white/85 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/85">
        <div className="flex h-14 items-center justify-between gap-3 px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-1.5 text-zinc-600 hover:bg-zinc-100 lg:hidden dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/" className="flex items-center gap-2.5">
              <KitForgeLogo />
              <div className="flex items-baseline gap-2">
                <span className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                  KitForge
                </span>
                <span className="hidden rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-600 sm:inline dark:bg-indigo-950 dark:text-indigo-400">
                  LOCAL SUITE
                </span>
              </div>
            </Link>
          </div>

          {/* Search Trigger */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex w-full max-w-md items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm text-zinc-500 transition-colors hover:border-zinc-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="h-4 w-4 shrink-0" />
              <span className="truncate">Search {TOOLS_REGISTRY.length} tools...</span>
            </span>
            <kbd className="hidden rounded border border-zinc-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-zinc-500 sm:inline dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
              Ctrl+K
            </kbd>
          </button>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5">
            <Link
              to="/directory"
              className="hidden items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 md:inline-flex dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <Compass className="h-4 w-4" />
              Directory
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="rounded-lg border border-zinc-200 bg-white p-2 text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Shell */}
      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className="no-print sticky top-14 hidden h-[calc(100vh-3.5rem)] w-64 shrink-0 overflow-y-auto border-r border-zinc-200 bg-white lg:block dark:border-zinc-800 dark:bg-zinc-950">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <div className="fixed inset-0 bg-zinc-950/50" onClick={() => setMobileMenuOpen(false)} />
            <aside className="relative z-50 flex h-full w-72 flex-col overflow-y-auto bg-white shadow-xl dark:bg-zinc-950">
              <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
                <div className="flex items-center gap-2">
                  <KitForgeLogo />
                  <span className="font-bold">KitForge</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Content & Footer */}
        <div className="flex min-h-[calc(100vh-3.5rem)] min-w-0 flex-1 flex-col">
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>

          <footer className="no-print border-t border-zinc-200 bg-white px-4 py-6 text-xs text-zinc-500 sm:px-6 lg:px-8 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
            <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                <KitForgeLogo />
                <div>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">KitForge</span> — Privacy-first
                  browser utility suite.
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <Link to="/directory" className="hover:text-zinc-900 dark:hover:text-zinc-100">
                  Tool Directory
                </Link>
                <Link to="/settings" className="hover:text-zinc-900 dark:hover:text-zinc-100">
                  Settings & Privacy
                </Link>
                <span>No accounts • No tracking • 100% Client-Side</span>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
