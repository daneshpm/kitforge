import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TOOL_CATEGORIES, TOOLS_REGISTRY } from '../../registry/tools';
import { SearchModal } from '../ui/SearchModal';
import { MobileBottomBar } from './MobileBottomBar';
import { Sidebar } from './Sidebar';

export function KitForgeLogo({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={`${className} shrink-0`} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#4F46E5" />
      <path d="M9 10.5C9 9.67157 9.67157 9 10.5 9H15.5V15.5H9V10.5Z" fill="white" fillOpacity="0.95" />
      <path d="M16.5 9H21.5C22.3284 9 23 9.67157 23 10.5V15.5H16.5V9Z" fill="white" fillOpacity="0.55" />
      <path d="M9 16.5H15.5V23H10.5C9.67157 23 9 22.3284 9 21.5V16.5Z" fill="white" fillOpacity="0.7" />
      <path d="M16.5 16.5H23V21.5C23 22.3284 22.3284 23 21.5 23H16.5V16.5Z" fill="white" />
    </svg>
  );
}

const ICON_BTN =
  'flex h-9 w-9 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50';

function MobileDrawer({ onClose }: { onClose: () => void }) {
  const panelRef = useRef<HTMLElement>(null);

  // Lock background scroll and handle Escape while open.
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="kf-fade absolute inset-0 bg-zinc-950/60" onClick={onClose} aria-hidden="true" />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        tabIndex={-1}
        className="kf-drawer relative flex h-full w-[min(20rem,86vw)] flex-col bg-white shadow-2xl outline-none dark:bg-zinc-950"
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 px-4 dark:border-zinc-800">
          <Link to="/" onClick={onClose} className="flex items-center gap-2.5 rounded">
            <KitForgeLogo />
            <span className="text-base font-bold tracking-tight">KitForge</span>
          </Link>
          <button type="button" onClick={onClose} aria-label="Close navigation menu" className={ICON_BTN}>
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="kf-safe-bottom min-h-0 flex-1">
          <Sidebar onNavigate={onClose} />
        </div>
      </aside>
    </div>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  const { resolvedTheme, toggleTheme, setSearchOpen } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the drawer on navigation, and reset scroll for new pages (not for in-page hashes).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMobileMenuOpen(false);
  }
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [pathname]);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
      <a
        href="#main"
        className="sr-only z-[60] rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>
      <SearchModal />

      {/* Top navigation */}
      <header className="no-print sticky top-0 z-30 border-b border-zinc-200 bg-white/90 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="flex h-14 items-center gap-2 px-3 sm:gap-3 sm:px-4 lg:px-6">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className={`${ICON_BTN} lg:hidden`}
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link to="/" className="flex shrink-0 items-center gap-2.5 rounded-lg">
            <KitForgeLogo />
            <span className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-50">KitForge</span>
          </Link>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search tools"
            className="mx-auto hidden w-full max-w-md items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-white sm:flex dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700"
          >
            <span className="flex min-w-0 items-center gap-2">
              <Search className="h-4 w-4 shrink-0" />
              <span className="truncate">Search {TOOLS_REGISTRY.length} tools</span>
            </span>
            <kbd className="hidden rounded border border-zinc-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-zinc-600 md:inline dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
              Ctrl K
            </kbd>
          </button>

          <div className="ml-auto flex items-center gap-1 sm:ml-0">
            <Link
              to="/directory"
              className="hidden items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 md:inline-flex dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <Compass className="h-4 w-4" />
              Directory
            </Link>
            <button type="button" onClick={() => setSearchOpen(true)} aria-label="Open search" className={`${ICON_BTN} sm:hidden`}>
              <Search className="h-[18px] w-[18px]" />
            </button>
            <button type="button" onClick={toggleTheme} aria-label="Toggle color theme" className={ICON_BTN}>
              {resolvedTheme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Desktop sidebar */}
        <aside
          aria-label="Sidebar"
          className="no-print sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-64 shrink-0 border-r border-zinc-200 bg-white lg:block dark:border-zinc-800 dark:bg-zinc-950"
        >
          <Sidebar />
        </aside>

        {mobileMenuOpen && <MobileDrawer onClose={closeMenu} />}

        {/* Content & footer */}
        <div className="flex min-h-[calc(100dvh-3.5rem)] min-w-0 flex-1 flex-col">
          <main id="main" className="min-w-0 flex-1 px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
            <div key={pathname} className="kf-page">
              {children}
            </div>
          </main>

          <footer className="no-print border-t border-zinc-200 bg-white px-4 py-8 text-xs text-zinc-600 max-lg:pb-24 sm:px-6 lg:px-8 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
            <div className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2 sm:col-span-2 lg:col-span-1">
                <div className="flex items-center gap-2">
                  <KitForgeLogo className="h-6 w-6" />
                  <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">KitForge</span>
                </div>
                <p className="max-w-xs leading-relaxed">
                  {TOOLS_REGISTRY.length} privacy-first utilities that run entirely in your browser. No uploads, no accounts.
                </p>
              </div>
              <FooterCol title="Explore">
                <Link to="/">Home</Link>
                <Link to="/directory">All tools</Link>
                <Link to="/guides">Guides</Link>
                <Link to="/#recent">Recent &amp; favorites</Link>
                <Link to="/settings">Settings &amp; data</Link>
              </FooterCol>
              <FooterCol title="Popular categories">
                {TOOL_CATEGORIES.slice(0, 5).map((c) => (
                  <Link key={c.id} to={`/category/${c.id}`}>
                    {c.name}
                  </Link>
                ))}
              </FooterCol>
              <FooterCol title="Trust">
                <Link to="/privacy">Privacy policy</Link>
                <Link to="/terms">Terms of use</Link>
                <Link to="/about">About</Link>
                <Link to="/contact">Contact</Link>
                <Link to="/#faq">FAQ</Link>
                <span>Works offline once loaded</span>
              </FooterCol>
            </div>
            <div className="mx-auto mt-8 max-w-6xl border-t border-zinc-200 pt-4 text-[11px] dark:border-zinc-800">
              No accounts. No tracking. 100% client-side.
            </div>
          </footer>
        </div>
      </div>

      <MobileBottomBar />
    </div>
  );
}

function FooterCol({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-200">{title}</div>
      <div className="flex flex-col items-start gap-1.5 [&_a]:rounded [&_a:hover]:text-zinc-900 dark:[&_a:hover]:text-zinc-100">
        {children}
      </div>
    </div>
  );
}
