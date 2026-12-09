import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  FileCheck2,
  Flame,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  TOOL_CATEGORIES,
  TOOLS_REGISTRY,
  getToolById,
  getToolsByCategory,
  matchToolsForFile,
} from '../registry/tools';
import { detectFileKind, formatBytes } from '../utils/fileUtils';
import { FileDropzone } from '../components/ui/FileDropzone';
import { DynamicIcon } from '../components/ui/IconMap';
import { ToolCard } from '../components/ui/ToolCard';

const QUICK_ACTION_IDS = [
  'json-formatter',
  'image-compressor',
  'pdf-merge',
  'password-generator',
  'qr-generator',
  'word-counter',
];

export default function HomePage() {
  const { favorites, recents, recentFiles, setStagedFiles, setSearchOpen } = useApp();
  const navigate = useNavigate();
  const [universalFiles, setUniversalFiles] = useState<File[]>([]);

  const favoriteTools = useMemo(
    () => favorites.map((id) => getToolById(id)).filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [favorites]
  );

  const recentTools = useMemo(
    () => recents.map((r) => getToolById(r.id)).filter((t): t is NonNullable<typeof t> => Boolean(t)).slice(0, 4),
    [recents]
  );

  const popularTools = useMemo(() => TOOLS_REGISTRY.filter((t) => t.popular).slice(0, 8), []);
  const featuredTools = useMemo(() => TOOLS_REGISTRY.filter((t) => t.featured), []);
  const quickActions = useMemo(
    () => QUICK_ACTION_IDS.map((id) => getToolById(id)).filter((t): t is NonNullable<typeof t> => Boolean(t)),
    []
  );

  const matchedTools = useMemo(() => {
    if (universalFiles.length === 0) return [];
    const primary = universalFiles[0];
    const specific = matchToolsForFile(primary);
    const generics = ['file-inspector', 'hash-generator', 'zip-archive']
      .map((id) => getToolById(id))
      .filter((t): t is NonNullable<typeof t> => Boolean(t));
    const combined = [...specific];
    for (const g of generics) {
      if (!combined.some((c) => c.id === g.id)) combined.push(g);
    }
    return combined;
  }, [universalFiles]);

  const launchWithFiles = (route: string) => {
    setStagedFiles(universalFiles);
    navigate(route);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      {/* Hero + Universal Dropzone */}
      <section className="grid grid-cols-1 items-center gap-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs lg:grid-cols-12 lg:p-8 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="space-y-4 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{TOOLS_REGISTRY.length} Tools • 100% Client-Side • Zero Uploads</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            Every everyday utility, running privately in your browser.
          </h1>
          <p className="text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
            Compress images, merge or sign PDFs, format JSON &amp; SQL, clean CSVs, generate invoices, and inspect
            media—without accounts, watermarks, or sending a single byte to a server.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
            >
              <Search className="h-4 w-4" />
              Search Tools
              <kbd className="rounded bg-indigo-500/50 px-1.5 py-0.5 text-[11px]">Ctrl+K</kbd>
            </button>
            <Link
              to="/directory"
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Browse All Tools
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Universal Dropzone */}
        <div className="lg:col-span-6">
          {universalFiles.length === 0 ? (
            <FileDropzone
              multiple
              onFiles={(files) => setUniversalFiles(files)}
              label="Universal Drop Zone — Drop any file to match tools"
              sublabel="Images, PDFs, CSV, JSON, ZIP, Audio, Video, SVG, or Text • Ctrl+V to paste"
            />
          ) : (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 dark:border-indigo-800/60 dark:bg-indigo-950/20">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {universalFiles.length === 1
                      ? `${universalFiles[0].name} (${formatBytes(universalFiles[0].size)})`
                      : `${universalFiles.length} files staged`}
                  </span>
                  <span className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-600 ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700">
                    {detectFileKind(universalFiles[0]).label}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setUniversalFiles([])}
                  className="rounded-lg p-1 text-zinc-500 hover:bg-white hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                  aria-label="Clear staged files"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mb-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Open directly in a compatible tool:
              </p>
              <div className="grid max-h-48 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                {matchedTools.map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => launchWithFiles(tool.route)}
                    className="flex items-center gap-2.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-left text-xs font-medium text-zinc-800 transition-colors hover:border-indigo-400 hover:text-indigo-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-indigo-500"
                  >
                    <DynamicIcon name={tool.iconName} className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                    <span className="truncate">{tool.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Quick Action Shortcuts */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Quick Actions
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {quickActions.map((tool) => (
            <Link
              key={tool.id}
              to={tool.route}
              className="flex items-center gap-2.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs font-medium text-zinc-800 transition-all hover:border-indigo-300 hover:shadow-xs dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:border-indigo-700"
            >
              <DynamicIcon name={tool.iconName} className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
              <span className="truncate">{tool.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Favorites & Recently Used */}
      {(favoriteTools.length > 0 || recentTools.length > 0) && (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {favoriteTools.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Favorites</h2>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {favoriteTools.slice(0, 4).map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </div>
          )}

          {recentTools.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-zinc-500" />
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Recently Used</h2>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {recentTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Featured Tools */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Featured Studios</h2>
          </div>
          <Link to="/directory" className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400">
            View full directory →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>

      {/* Most Popular Tools */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-orange-500" />
          <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Most Popular</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popularTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>

      {/* Explore Categories */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Explore by Category
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {TOOL_CATEGORIES.length} specialized categories with {TOOLS_REGISTRY.length} ready-to-use browser tools.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOOL_CATEGORIES.map((cat) => {
            const count = getToolsByCategory(cat.id).length;
            return (
              <Link
                key={cat.id}
                to={`/category/${cat.id}`}
                className="group flex items-start gap-4 rounded-xl border border-zinc-200 bg-white p-4 transition-all hover:border-indigo-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-indigo-700"
              >
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${cat.accentClass}`}>
                  <DynamicIcon name={cat.iconName} className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-zinc-900 group-hover:text-indigo-600 dark:text-zinc-100 dark:group-hover:text-indigo-400">
                      {cat.name}
                    </h3>
                    <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                      {count} tools
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-zinc-500 dark:text-zinc-400">{cat.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Files Metadata (if any) */}
      {recentFiles.length > 0 && (
        <section className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Recent Local Activity (Metadata Only)
            </h2>
            <Link to="/settings" className="text-xs text-indigo-600 hover:underline dark:text-indigo-400">
              Manage history
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentFiles.slice(0, 5).map((rf) => {
              const tool = getToolById(rf.toolId);
              return (
                <Link
                  key={rf.id}
                  to={tool?.route ?? '/'}
                  className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-700 hover:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-800/70 dark:text-zinc-300"
                >
                  <span className="max-w-[140px] truncate font-medium">{rf.name}</span>
                  <span className="text-zinc-400">• {formatBytes(rf.size)}</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
