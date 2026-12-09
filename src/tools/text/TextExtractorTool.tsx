import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyToClipboard } from '../../utils/fileUtils';

export default function TextExtractorTool() {
  const [input, setInput] = useState(
    'Visit https://kitforge.local or https://example.com/docs. Reach us at hello@kitforge.local or support@example.org.'
  );
  const [mode, setMode] = useState<'urls' | 'emails' | 'numbers'>('urls');
  const [copied, setCopied] = useState(false);

  const extracted = useMemo(() => {
    const patterns = {
      urls: /https?:\/\/[^\s<>"')]+/gi,
      emails: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
      numbers: /-?\d+(?:\.\d+)?/g,
    };
    const matches = input.match(patterns[mode]) ?? [];
    return Array.from(new Set(matches));
  }, [input, mode]);

  const handleCopy = async () => {
    await copyToClipboard(extracted.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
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

        <button
          type="button"
          onClick={handleCopy}
          disabled={extracted.length === 0}
          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium disabled:opacity-40 dark:border-zinc-700"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
          Copy ({extracted.length})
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
