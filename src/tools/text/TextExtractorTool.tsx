import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useCopy } from '../developer/useCopy';

export default function TextExtractorTool() {
  const [input, setInput] = useState(
    'Visit https://kitforge.local or https://example.com/docs. Reach us at hello@kitforge.local or support@example.org.'
  );
  const [mode, setMode] = useState<'urls' | 'emails' | 'numbers'>('urls');
  const [unique, setUnique] = useState(true);
  const { copied, failed, copy } = useCopy();

  const extracted = useMemo(() => {
    const patterns = {
      urls: /\b(?:https?:\/\/|www\.)[^\s<>"')]+/gi,
      emails: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
      numbers: /-?\d+(?:,\d{3})*(?:\.\d+)?/g,
    };
    let matches: string[] = input.match(patterns[mode]) ?? [];
    if (mode === 'urls') matches = matches.map((u) => u.replace(/[.,;:!?'"\]}]+$/, ''));
    return unique ? Array.from(new Set(matches)) : matches;
  }, [input, mode, unique]);

  const handleCopy = () => {
    void copy(extracted.join('\n'));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="flex gap-2">
          {(['urls', 'emails', 'numbers'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium uppercase ${
                mode === m
                  ? 'bg-indigo-600 text-white'
                  : 'border border-zinc-200 dark:border-zinc-700'
              }`}
            >
              Extract {m}
            </button>
          ))}
        </div>

        <label className="ml-auto flex items-center gap-1.5 text-xs">
          <input type="checkbox" checked={unique} onChange={(e) => setUnique(e.target.checked)} />
          Unique only
        </label>
        <button
          type="button"
          onClick={handleCopy}
          disabled={extracted.length === 0}
          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium disabled:opacity-40 dark:border-zinc-700"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
          {failed ? 'Copy failed' : copied ? 'Copied' : 'Copy'} ({extracted.length})
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={12}
          placeholder="Paste text to scan..."
          className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
        />
        <textarea
          value={extracted.join('\n')}
          readOnly
          rows={12}
          placeholder="No matches found."
          className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 font-mono text-xs outline-none dark:border-zinc-800 dark:bg-zinc-900/60"
        />
      </div>
    </div>
  );
}
