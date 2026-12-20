import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { GUIDES, GUIDES_UPDATED, getGuide } from '../content/guides';
import { getToolById } from '../registry/tools';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function GuidesIndexPage() {
  useDocumentTitle('Guides: How to Merge PDFs, Compress Images, Format JSON & More | KitForge', true);
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Guides</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Short, practical how-tos for the things people do most with PDFs, images and data, with a free private tool for each.
        </p>
      </header>
      <ul className="space-y-3">
        {GUIDES.map((g) => (
          <li key={g.slug}>
            <Link
              to={`/guides/${g.slug}`}
              className="block rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-indigo-700"
            >
              <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">{g.tag}</span>
              <h2 className="mt-0.5 text-base font-semibold text-zinc-900 dark:text-zinc-100">{g.h1}</h2>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{g.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function GuidePage() {
  const { slug } = useParams<{ slug: string }>();
  const guide = getGuide(slug ?? '');
  useDocumentTitle(guide ? `${guide.title} | KitForge` : 'Guide not found', !!guide);

  if (!guide) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Guide not found</h1>
        <Link to="/guides" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-400">
          <ArrowLeft className="h-4 w-4" /> All guides
        </Link>
      </div>
    );
  }

  const tools = guide.toolIds.map((id) => getToolById(id)).filter((t) => !!t);
  const others = GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 4);

  return (
    <article className="mx-auto max-w-3xl space-y-6 py-6 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
      <nav aria-label="Breadcrumb" className="text-xs text-zinc-600 dark:text-zinc-400">
        <Link to="/guides" className="hover:text-zinc-900 dark:hover:text-zinc-100">Guides</Link>
        <span className="mx-1.5" aria-hidden="true">/</span>
        <span className="font-medium text-zinc-900 dark:text-zinc-100">{guide.tag}</span>
      </nav>
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">{guide.h1}</h1>
        <p className="text-xs text-zinc-500">Updated {GUIDES_UPDATED}</p>
        <p className="text-base">{guide.intro}</p>
      </header>

      <div className="flex flex-wrap gap-2">
        {tools.map((t) => (
          <Link
            key={t!.id}
            to={t!.route}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Open {t!.name} <ArrowRight className="h-4 w-4" />
          </Link>
        ))}
      </div>

      {guide.sections.map((s) => (
        <section key={s.h2} className="space-y-2">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{s.h2}</h2>
          {s.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {s.list && (
            <ul className="list-disc space-y-1 pl-5">
              {s.list.map((li) => (
                <li key={li}>{li}</li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <section className="space-y-3 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Frequently asked questions</h2>
        <dl className="space-y-3">
          {guide.faq.map((f) => (
            <div key={f.q}>
              <dt className="font-medium text-zinc-900 dark:text-zinc-100">{f.q}</dt>
              <dd className="mt-0.5 text-zinc-600 dark:text-zinc-400">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="space-y-2 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">More guides</h2>
        <ul className="space-y-1">
          {others.map((g) => (
            <li key={g.slug}>
              <Link to={`/guides/${g.slug}`} className="text-indigo-600 hover:underline dark:text-indigo-400">{g.h1}</Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
