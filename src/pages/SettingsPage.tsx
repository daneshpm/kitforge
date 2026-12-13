import { Check, Monitor, Moon, ShieldCheck, Sun, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ThemeMode } from '../types/tool';
import { PageHeader } from '../components/layout/PageParts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

function DataRow({ title, count, noun, onClear }: { title: string; count: number; noun: string; onClear: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{title}</div>
        <div className="text-xs text-zinc-600 dark:text-zinc-400">
          {count} {noun}
        </div>
      </div>
      <button
        type="button"
        onClick={onClear}
        disabled={count === 0}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
      >
        <Trash2 className="h-3.5 w-3.5" />
        Clear
      </button>
    </div>
  );
}

export default function SettingsPage() {
  useDocumentTitle('Settings');
  const { theme, setTheme, favorites, recents, recentFiles, clearFavorites, clearRecents, clearRecentFiles } = useApp();

  const themeOptions: { id: ThemeMode; label: string; icon: typeof Sun }[] = [
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'system', label: 'System', icon: Monitor },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Settings & privacy" description="Choose your theme and manage what is stored in this browser." />

      <section className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Appearance</h2>
        <div role="radiogroup" aria-label="Color theme" className="grid grid-cols-3 gap-2 sm:gap-3">
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setTheme(opt.id)}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-3 text-sm font-medium transition-colors sm:flex-row sm:justify-between sm:px-4 ${
                  active
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-800 dark:border-indigo-400 dark:bg-indigo-950/50 dark:text-indigo-200'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  {opt.label}
                </span>
                {active && <Check className="hidden h-4 w-4 sm:block" />}
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Data stored in this browser</h2>
        <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          KitForge never stores file contents. Only preferences and safe metadata (names, sizes, types) are kept locally.
        </p>
        <div className="mt-2 divide-y divide-zinc-100 dark:divide-zinc-800">
          <DataRow title="Favorite tools" count={favorites.length} noun="saved" onClear={clearFavorites} />
          <DataRow title="Recently used tools" count={recents.length} noun="entries" onClear={clearRecents} />
          <DataRow title="Recent file metadata" count={recentFiles.length} noun="records" onClear={clearRecentFiles} />
        </div>
      </section>

      <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:p-5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
        <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
          <ShieldCheck className="h-5 w-5" />
          Privacy &amp; offline architecture
        </div>
        <p className="mt-2 text-xs leading-relaxed text-emerald-900/90 dark:text-emerald-200/90">
          Every tool executes inside your browser using native Web APIs (Canvas, Web Crypto, Web Audio, FileReader) and
          client-side libraries. No files are uploaded to external servers, and a service worker caches the app shell for
          offline reliability.
        </p>
      </section>
    </div>
  );
}
