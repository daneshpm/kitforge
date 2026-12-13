import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  FileCheck2,
  Flame,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UserX,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  TOOL_CATEGORIES,
  TOOLS_REGISTRY,
  getCategoryById,
  getPopularTools,
  getToolsByCategory,
  matchToolsForFile,
  resolveTools,
} from '../registry/tools';
import type { CategoryId, ToolDefinition } from '../types/tool';
import { detectFileKind, formatBytes } from '../utils/fileUtils';
import { FileDropzone } from '../components/ui/FileDropzone';
import { DynamicIcon } from '../components/ui/IconMap';
import { ToolCard, ToolRow, ToolTile } from '../components/ui/ToolCard';
import { Faq, type FaqItem } from '../components/home/Faq';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const QUICK_ACTION_IDS = [
  'image-compressor',
  'pdf-merge',
  'jpg-to-png',
  'image-resizer',
  'pdf-compress',
  'pdf-split',
  'image-to-pdf',
  'qr-generator',
  'json-formatter',
  'password-generator',
  'word-counter',
  'video-to-gif',
];

const COMMON_TASKS: { label: string; id: string }[] = [
  { label: 'JPG to PNG', id: 'jpg-to-png' },
  { label: 'PNG to JPG', id: 'png-to-jpg' },
  { label: 'WebP to JPG', id: 'webp-to-jpg' },
  { label: 'WebP to PNG', id: 'webp-to-png' },
  { label: 'AVIF to JPG', id: 'avif-to-jpg' },
  { label: 'PDF to image', id: 'pdf-to-image' },
  { label: 'Images to PDF', id: 'image-to-pdf' },
  { label: 'Sign PDF', id: 'pdf-sign' },
  { label: 'Watermark PDF', id: 'pdf-watermark' },
  { label: 'Watermark image', id: 'image-watermark' },
  { label: 'PDF to text', id: 'pdf-to-text' },
  { label: 'SVG to PNG', id: 'svg-converter' },
  { label: 'Compress image', id: 'image-compressor' },
  { label: 'Resize image', id: 'image-resizer' },
  { label: 'Video to GIF', id: 'video-to-gif' },
  { label: 'Format JSON', id: 'json-formatter' },
];

const FAQ: FaqItem[] = [
  {
    q: 'Are my files uploaded anywhere?',
    a: 'No. Every tool runs inside your browser using built-in web APIs and local code. Your files are never sent to a server, so there is nothing to leak, log or store on our side.',
  },
  {
    q: 'Do I need an account or a subscription?',
    a: 'No account, no sign-up, no watermarks and no daily limits. Open a tool and use it.',
  },
  {
    q: 'Does it work offline?',
    a: 'Yes. After the first load the app caches itself, so most tools keep working without a connection. Tools never need the network to process your files.',
  },
  {
    q: 'Is there a file size limit?',
    a: 'There is no server limit. The practical limit is your device memory, so very large videos or PDFs may be slow on older phones. The drop zone warns you above 250 MB.',
  },
  {
    q: 'What does KitForge remember about me?',
    a: 'Only your theme, favorites and recently used tools, stored in your browser. Recent files keep just the name, size and type, never the content. You can clear all of it in Settings.',
  },
  {
    q: 'Which browsers are supported?',
    a: 'Current versions of Chrome, Edge, Firefox and Safari on desktop and mobile.',
  },
];

function SectionHeading({
  icon,
  title,
  hint,
  action,
  id,
}: {
  icon?: ReactNode;
  title: string;
  hint?: string;
  action?: ReactNode;
  id?: string;
}) {
  return (
    <div id={id} className="mb-3 flex scroll-mt-24 items-end justify-between gap-3">
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight text-zinc-900 sm:text-lg dark:text-zinc-100">
          {icon}
          {title}
        </h2>
        {hint && <p className="mt-0.5 text-xs text-zinc-600 sm:text-sm dark:text-zinc-400">{hint}</p>}
      </div>
      {action}
    </div>
  );
}

const SEE_ALL = 'shrink-0 rounded text-xs font-medium text-indigo-700 hover:underline dark:text-indigo-300';

export default function HomePage() {
  const { favorites, recents, recentFiles, setStagedFiles, setSearchOpen } = useApp();
  const navigate = useNavigate();
  const { hash } = useLocation();
  useDocumentTitle();
  const [universalFiles, setUniversalFiles] = useState<File[]>([]);
  const [tab, setTab] = useState<CategoryId | 'all'>('all');
  const [showAllInCat, setShowAllInCat] = useState(false);

  // In-page anchors (/#recent, /#faq, /#privacy) used by the footer and mobile bar.
  useEffect(() => {
    if (!hash) return;
    const id = hash.slice(1);
    const t = window.setTimeout(() => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }, 60);
    return () => window.clearTimeout(t);
  }, [hash]);

  const inScope = (t: ToolDefinition) => tab === 'all' || t.category === tab;
  const category = tab === 'all' ? undefined : getCategoryById(tab);

  const favoriteTools = useMemo(() => resolveTools(favorites).filter(inScope), [favorites, tab]); // eslint-disable-line react-hooks/exhaustive-deps
  const recentTools = useMemo(() => resolveTools(recents.map((r) => r.id)).filter(inScope).slice(0, 6), [recents, tab]); // eslint-disable-line react-hooks/exhaustive-deps

  const quickActions = useMemo(() => {
    if (tab === 'all') {
      const base = resolveTools(QUICK_ACTION_IDS);
      if (base.length >= 12) return base.slice(0, 12);
      const extra = getPopularTools(40).filter((t) => !base.some((b) => b.id === t.id));
      return [...base, ...extra].slice(0, 12);
    }
    const pool = getToolsByCategory(tab);
    const popular = pool.filter((t) => t.popular);
    return [...popular, ...pool.filter((t) => !t.popular)].slice(0, 12);
  }, [tab]);

  const commonTasks = useMemo(
    () => COMMON_TASKS.map((c) => ({ ...c, tool: resolveTools([c.id])[0] })).filter((c) => c.tool && inScope(c.tool)),
    [tab] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const popularTools = useMemo(() => getPopularTools(8, tab === 'all' ? undefined : tab), [tab]);
  const featuredTools = useMemo(() => TOOLS_REGISTRY.filter((t) => t.featured).slice(0, 6), []);
  const categoryTools = useMemo(() => (tab === 'all' ? [] : getToolsByCategory(tab)), [tab]);
  const visibleCategoryTools = showAllInCat ? categoryTools : categoryTools.slice(0, 18);

  const matchedTools = useMemo(() => {
    if (universalFiles.length === 0) return [];
    const specific = matchToolsForFile(universalFiles[0]);
    const generics = resolveTools(['file-inspector', 'hash-generator', 'zip-archive']);
    const combined = [...specific];
    for (const g of generics) if (!combined.some((c) => c.id === g.id)) combined.push(g);
    return combined;
  }, [universalFiles]);

  const launchWithFiles = (route: string) => {
    setStagedFiles(universalFiles);
    navigate(route);
  };

  const selectTab = (next: CategoryId | 'all') => {
    setTab(next);
    setShowAllInCat(false);
  };

  const hasPersonal = favoriteTools.length > 0 || recentTools.length > 0;

  return (
    <div className="mx-auto max-w-6xl space-y-10 sm:space-y-12">
      {/* Hero + universal drop zone */}
      <section className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-white p-5 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-200/50 blur-3xl dark:bg-indigo-500/10"
        />
        <div className="relative grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-4 lg:col-span-6">
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-800 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-200">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{TOOLS_REGISTRY.length} tools &bull; 100% client-side &bull; zero uploads</span>
            </div>

            <h1 className="text-balance text-3xl font-bold leading-[1.1] tracking-tight text-zinc-900 sm:text-4xl lg:text-[2.6rem] dark:text-zinc-50">
              Every everyday utility, running privately in your browser.
            </h1>
            <p className="text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
              Compress images, merge or sign PDFs, format JSON and SQL, clean CSVs, generate invoices and inspect media.
              No accounts, no watermarks, and not a single byte sent to a server.
            </p>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex w-full max-w-md items-center gap-3 rounded-xl border border-zinc-300 bg-white px-3.5 py-3 text-left text-sm text-zinc-600 shadow-xs transition-colors hover:border-indigo-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-indigo-500"
            >
              <Search className="h-4 w-4 shrink-0 text-zinc-500" />
              <span className="min-w-0 flex-1 truncate">Search {TOOLS_REGISTRY.length} tools, e.g. &ldquo;compress pdf&rdquo;</span>
              <kbd className="hidden rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600 sm:inline dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                Ctrl K
              </kbd>
            </button>
            <Link to="/directory" className="inline-flex items-center gap-1.5 rounded text-sm font-medium text-indigo-700 hover:underline dark:text-indigo-300">
              Browse all tools
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="min-w-0 lg:col-span-6">
            {universalFiles.length === 0 ? (
              <FileDropzone
                multiple
                onFiles={(files) => setUniversalFiles(files)}
                label="Drop any file to find the right tool"
                sublabel="Images, PDFs, CSV, JSON, ZIP, audio, video, SVG or text. Ctrl+V to paste."
              />
            ) : (
              <div className="kf-fade rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 dark:border-indigo-800/60 dark:bg-indigo-950/20">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <FileCheck2 className="h-4 w-4 shrink-0 text-indigo-700 dark:text-indigo-300" />
                    <span className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {universalFiles.length === 1
                        ? `${universalFiles[0].name} (${formatBytes(universalFiles[0].size)})`
                        : `${universalFiles.length} files staged`}
                    </span>
                    <span className="shrink-0 rounded bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-700 ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700">
                      {detectFileKind(universalFiles[0]).label}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setUniversalFiles([])}
                    className="rounded-lg p-1.5 text-zinc-600 hover:bg-white hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                    aria-label="Clear staged files"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="mb-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">Open directly in a compatible tool:</p>
                <div className="kf-thin-scroll grid max-h-56 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                  {matchedTools.map((tool) => (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => launchWithFiles(tool.route)}
                      className="flex items-center gap-2.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-left text-xs font-medium text-zinc-800 transition-colors hover:border-indigo-400 hover:text-indigo-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-indigo-500"
                    >
                      <DynamicIcon name={tool.iconName} className="h-4 w-4 shrink-0 text-indigo-700 dark:text-indigo-300" />
                      <span className="truncate">{tool.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Category tab bar: filters everything below */}
      <nav aria-label="Filter by category" className="-mt-4 sm:-mt-6">
        <div className="kf-scroll-x -mx-4 flex gap-1.5 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          {([{ id: 'all', name: 'All' }, ...TOOL_CATEGORIES] as { id: CategoryId | 'all'; name: string }[]).map((c) => {
            const on = tab === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => selectTab(c.id)}
                aria-pressed={on}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                  on
                    ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700'
                }`}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Quick actions */}
      <section aria-labelledby="quick-actions">
        <SectionHeading
          id="quick-actions"
          icon={<Zap className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />}
          title={category ? `Quick ${category.name} actions` : 'Quick actions'}
          action={
            category ? (
              <Link to={`/category/${category.id}`} className={SEE_ALL}>
                All {category.name} tools
              </Link>
            ) : undefined
          }
        />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5 lg:grid-cols-3 xl:grid-cols-4">
          {quickActions.map((tool) => (
            <ToolTile key={tool.id} tool={tool} />
          ))}
        </div>
      </section>

      {/* Common tasks */}
      {commonTasks.length > 0 && (
        <section aria-labelledby="common-tasks">
          <SectionHeading id="common-tasks" title="Common tasks" hint="Jump straight to what people do most." />
          <div className="flex flex-wrap gap-2">
            {commonTasks.map(({ label, tool }) => (
              <Link
                key={label}
                to={tool.route}
                className="group inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white py-1.5 pl-3 pr-2.5 text-[13px] font-medium text-zinc-800 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/40 dark:hover:text-indigo-200"
              >
                {label}
                <ArrowRight className="h-3.5 w-3.5 text-zinc-500 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none dark:text-zinc-400" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Favorites & recent */}
      <section id="recent" className="scroll-mt-20" aria-label="Favorites and recent tools">
        {hasPersonal ? (
          <div className="grid grid-cols-1 gap-x-8 gap-y-8 lg:grid-cols-2">
            {favoriteTools.length > 0 && (
              <div>
                <SectionHeading icon={<Star className="h-4 w-4 fill-amber-400 text-amber-500" />} title="Favorites" />
                <div className="grid grid-cols-1 gap-x-3 gap-y-0.5">
                  {favoriteTools.slice(0, 6).map((tool) => (
                    <ToolRow key={tool.id} tool={tool} />
                  ))}
                </div>
              </div>
            )}
            {recentTools.length > 0 && (
              <div>
                <SectionHeading icon={<Clock className="h-4 w-4 text-zinc-600 dark:text-zinc-400" />} title="Recently used" />
                <div className="grid grid-cols-1 gap-x-3 gap-y-0.5">
                  {recentTools.map((tool) => (
                    <ToolRow key={tool.id} tool={tool} />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          tab === 'all' && (
            <div className="flex items-center gap-3 rounded-2xl border border-dashed border-zinc-300 bg-white/60 px-4 py-4 dark:border-zinc-700 dark:bg-zinc-900/40">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                <Star className="h-4 w-4" />
              </span>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                <span className="font-medium text-zinc-900 dark:text-zinc-100">Your favorites and recent tools will show up here.</span>{' '}
                Tap the star on any tool to pin it.
              </p>
            </div>
          )
        )}

        {tab === 'all' && recentFiles.length > 0 && (
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between gap-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                Recent files (names only)
              </h3>
              <Link to="/settings" className={SEE_ALL}>
                Manage history
              </Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {recentFiles.slice(0, 5).map((rf) => {
                const tool = resolveTools([rf.toolId])[0];
                return (
                  <Link
                    key={rf.id}
                    to={tool?.route ?? '/'}
                    className="inline-flex max-w-full items-center gap-2 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-700 hover:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                  >
                    <span className="max-w-[160px] truncate font-medium">{rf.name}</span>
                    <span className="shrink-0 text-zinc-500">{formatBytes(rf.size)}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Featured (cards used sparingly) */}
      {tab === 'all' && featuredTools.length > 0 && (
        <section aria-labelledby="featured">
          <SectionHeading
            id="featured"
            icon={<Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />}
            title="Featured studios"
            action={<Link to="/directory" className={SEE_ALL}>Full directory</Link>}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {featuredTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} badges={false} />
            ))}
          </div>
        </section>
      )}

      {/* Most popular */}
      {popularTools.length > 0 && (
        <section aria-labelledby="popular">
          <SectionHeading id="popular" icon={<Flame className="h-4 w-4 text-orange-500" />} title="Most popular" />
          <div className="grid grid-cols-1 gap-x-6 gap-y-0.5 sm:grid-cols-2">
            {popularTools.map((tool) => (
              <ToolRow key={tool.id} tool={tool} showCategory={tab === 'all'} badges={false} />
            ))}
          </div>
        </section>
      )}

      {/* Category contents when a tab is active */}
      {category && (
        <section aria-labelledby="in-category">
          <SectionHeading
            id="in-category"
            icon={
              <span className={`flex h-6 w-6 items-center justify-center rounded-md ${category.accentClass}`}>
                <DynamicIcon name={category.iconName} className="h-3.5 w-3.5" />
              </span>
            }
            title={`All ${category.name} tools`}
            hint={`${categoryTools.length} tools. ${category.description}`}
          />
          <div className="grid grid-cols-1 gap-x-6 gap-y-0.5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleCategoryTools.map((tool) => (
              <ToolRow key={tool.id} tool={tool} />
            ))}
          </div>
          {categoryTools.length > 18 && (
            <div className="mt-3 flex items-center gap-4">
              <button
                type="button"
                onClick={() => setShowAllInCat((v) => !v)}
                className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                {showAllInCat ? 'Show fewer' : `Show all ${categoryTools.length}`}
              </button>
              <Link to={`/category/${category.id}`} className={SEE_ALL}>
                Open category page
              </Link>
            </div>
          )}
        </section>
      )}

      {/* Browse by category */}
      <section aria-labelledby="browse">
        <SectionHeading
          id="browse"
          title="Browse by category"
          hint={`${TOOL_CATEGORIES.length} categories, ${TOOLS_REGISTRY.length} tools.`}
          action={<Link to="/directory" className={SEE_ALL}>All tools</Link>}
        />
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {TOOL_CATEGORIES.map((cat) => {
            const count = getToolsByCategory(cat.id).length;
            return (
              <Link
                key={cat.id}
                to={`/category/${cat.id}`}
                className="group flex min-w-0 items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3 transition-colors hover:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-700/80"
              >
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${cat.accentClass}`}>
                  <DynamicIcon name={cat.iconName} className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-zinc-900 group-hover:text-indigo-700 dark:text-zinc-100 dark:group-hover:text-indigo-300">
                      {cat.name}
                    </span>
                    <span className="shrink-0 text-xs font-medium tabular-nums text-zinc-600 dark:text-zinc-400">{count} tools</span>
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-zinc-600 dark:text-zinc-400">{cat.description}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Privacy */}
      <section
        id="privacy"
        aria-labelledby="privacy-title"
        className="scroll-mt-20 rounded-3xl border border-emerald-200 bg-emerald-50 p-5 sm:p-8 dark:border-emerald-900/50 dark:bg-emerald-950/25"
      >
        <h2 id="privacy-title" className="text-lg font-semibold tracking-tight text-emerald-950 sm:text-xl dark:text-emerald-100">
          Your files never leave your device
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-emerald-900/90 dark:text-emerald-200/90">
          KitForge does the work locally, with the browser you already have. That is why it is private by design, not by policy.
        </p>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { icon: Lock, title: 'No uploads', text: 'Processing happens on your device. Nothing is sent to a server.' },
            { icon: UserX, title: 'No account', text: 'No sign-up, no email, no limits or watermarks to remove.' },
            { icon: WifiOff, title: 'Works offline', text: 'Once loaded, most tools keep working with no connection.' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-800">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">{title}</div>
                <p className="mt-0.5 text-xs leading-relaxed text-emerald-900/90 dark:text-emerald-200/80">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20">
        <SectionHeading id="faq-title" title="Frequently asked questions" />
        <Faq items={FAQ} />
      </section>
    </div>
  );
}
