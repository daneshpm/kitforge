import { Check, Monitor, Moon, ShieldCheck, Sun, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ThemeMode } from '../types/tool';

export default function SettingsPage() {
  const {
    theme,
    setTheme,
    favorites,
    recents,
    recentFiles,
    clearFavorites,
    clearRecents,
    clearRecentFiles,
  } = useApp();

  const themeOptions: { id: ThemeMode; label: string; icon: typeof Sun }[] = [
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'system', label: 'System', icon: Monitor },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="border-b border-zinc-200 pb-5 dark:border-zinc-800">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Settings &amp; Privacy</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Customize your theme and manage locally stored preferences.
        </p>
      </div>

      {/* Theme */}
      <section className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Appearance</h2>
        <div className="grid grid-cols-3 gap-3">
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                  active
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950/50 dark:text-indigo-300'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  {opt.label}
                </span>
                {active && <Check className="h-4 w-4" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Local Data Management */}
      <section className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Local Storage Data</h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            KitForge never stores actual file contents in localStorage—only tool preferences and safe metadata.
          </p>
        </div>

        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
          <div className="flex items-center justify-between py-3">
            <div>
              <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Favorite Tools</div>
              <div className="text-xs text-zinc-500">{favorites.length} saved favorites</div>
            </div>
            <button
              type="button"
              onClick={clearFavorites}
              disabled={favorites.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>

          <div className="flex items-center justify-between py-3">
            <div>
              <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Recently Used Tools</div>
              <div className="text-xs text-zinc-500">{recents.length} recent entries</div>
            </div>
            <button
              type="button"
              onClick={clearRecents}
              disabled={recents.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>

          <div className="flex items-center justify-between py-3">
            <div>
              <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Recent File Metadata</div>
              <div className="text-xs text-zinc-500">{recentFiles.length} file metadata records</div>
            </div>
            <button
              type="button"
              onClick={clearRecentFiles}
              disabled={recentFiles.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
        </div>
      </section>

      {/* Privacy Guarantee */}
      <section className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
        <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
          <ShieldCheck className="h-5 w-5" />
          Privacy &amp; Offline Architecture
        </div>
        <p className="mt-2 text-xs leading-relaxed text-emerald-700 dark:text-emerald-400">
          Every tool in KitForge executes inside your browser using native Web APIs (Canvas, Web Crypto, Web Audio,
          FileReader) and client-side libraries. No files are uploaded to external servers, and a Service Worker caches
          the app shell for offline reliability.
        </p>
      </section>
    </div>
  );
}
