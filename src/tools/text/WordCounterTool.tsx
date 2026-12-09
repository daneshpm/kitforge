import { useMemo, useState } from 'react';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { readFileAsText } from '../../utils/fileUtils';

export default function WordCounterTool() {
  const [text, setText] = useState(
    'KitForge processes all text, documents, and media locally inside your browser.\n\nNo uploads, no accounts, and instant performance.'
  );

  useStagedFiles(async (files) => {
    if (files[0]) setText(await readFileAsText(files[0]));
  });

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, '').length;
    const sentences = trimmed ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length : 0;
    const readingMin = Math.max(0, Math.ceil(words / 225));
    const speakingMin = Math.max(0, Math.ceil(words / 140));

    const freq: Record<string, number> = {};
    if (trimmed) {
      for (const w of trimmed.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/)) {
        if (w.length > 3) freq[w] = (freq[w] ?? 0) + 1;
      }
    }
    const topWords = Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    return { words, chars, charsNoSpaces, sentences, paragraphs, readingMin, speakingMin, topWords };
  }, [text]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          ['Words', stats.words],
          ['Characters', stats.chars],
          ['No Spaces', stats.charsNoSpaces],
          ['Sentences', stats.sentences],
          ['Paragraphs', stats.paragraphs],
          ['Read Time', `${stats.readingMin} min`],
        ].map(([label, val]) => (
          <div key={String(label)} className="rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">{label}</div>
            <div className="mt-1 text-xl font-bold text-zinc-900 dark:text-zinc-50">{val}</div>
          </div>
        ))}
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={12}
        placeholder="Type or paste your text here..."
        className="w-full rounded-xl border border-zinc-200 bg-white p-4 text-sm leading-relaxed outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
      />

      {stats.topWords.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-zinc-500">Top keywords:</span>
          {stats.topWords.map(([word, count]) => (
            <span key={word} className="rounded-md bg-zinc-100 px-2.5 py-1 font-medium dark:bg-zinc-800">
              {word} ({count})
            </span>
          ))}
          <span className="ml-auto text-zinc-400">Speaking time: ~{stats.speakingMin} min</span>
        </div>
      )}
    </div>
  );
}
