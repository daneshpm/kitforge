import { Link, useLocation } from 'react-router-dom';
import { Clock, Grid2x2, Home, Search, Settings } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function MobileBottomBar() {
  const { pathname, hash } = useLocation();
  const { setSearchOpen, searchOpen } = useApp();

  const item = (active: boolean) =>
    `flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 ${
      active ? 'text-indigo-700 dark:text-indigo-300' : 'text-zinc-600 dark:text-zinc-400'
    }`;
  const iconCls = (active: boolean) =>
    `flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
      active ? 'bg-indigo-100 dark:bg-indigo-950/80' : ''
    }`;

  const onHome = pathname === '/' && hash !== '#recent';
  const onRecent = pathname === '/' && hash === '#recent';
  const onBrowse = pathname === '/directory' || pathname.startsWith('/category/');
  const onSettings = pathname === '/settings';

  return (
    <nav
      aria-label="Mobile"
      className="no-print kf-safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-zinc-200 bg-white/95 backdrop-blur-md lg:hidden dark:border-zinc-800 dark:bg-zinc-950/95"
    >
      <div className="mx-auto flex max-w-lg">
        <Link to="/" className={item(onHome)} aria-current={onHome ? 'page' : undefined}>
          <span className={iconCls(onHome)}><Home className="h-5 w-5" /></span>
          Home
        </Link>
        <Link to="/directory" className={item(onBrowse)} aria-current={onBrowse ? 'page' : undefined}>
          <span className={iconCls(onBrowse)}><Grid2x2 className="h-5 w-5" /></span>
          Browse
        </Link>
        <button type="button" onClick={() => setSearchOpen(true)} className={item(searchOpen)}>
          <span className={iconCls(searchOpen)}><Search className="h-5 w-5" /></span>
          Search
        </button>
        <Link to="/#recent" className={item(onRecent)} aria-current={onRecent ? 'page' : undefined}>
          <span className={iconCls(onRecent)}><Clock className="h-5 w-5" /></span>
          Recent
        </Link>
        <Link to="/settings" className={item(onSettings)} aria-current={onSettings ? 'page' : undefined}>
          <span className={iconCls(onSettings)}><Settings className="h-5 w-5" /></span>
          Settings
        </Link>
      </div>
    </nav>
  );
}
