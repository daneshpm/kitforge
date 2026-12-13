import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useCopy } from '../developer/useCopy';

export default function TextTransformTool() {
  const [text, setText] = useState('banana\napple\ncherry\napple\n  extra   spaces  ');
  const [history, setHistory] = useState<string[]>([]);
  const { copied, failed, copy } = useCopy();
  const words = (s: string) =>
    (s.match(/[\p{L}\p{N}]+(?:['\u2019][\p{L}\p{N}]+)*/gu) ?? []).map((w) => w.replace(/['\u2019]/g, ''));
  const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();

  const transforms: { label: string; fn: (s: string) => string }[] = [
    { label: 'UPPERCASE', fn: (s) => s.toUpperCase() },
    { label: 'lowercase', fn: (s) => s.toLowerCase() },
    {
      label: 'Title Case',
      fn: (s) => s.replace(/[\p{L}\p{N}][\p{L}\p{N}'\u2019]*/gu, cap),
    },
    {
      label: 'Sentence case',
      fn: (s) => s.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_m, a: string, b: string) => a + b.toUpperCase()),
    },
    {
      label: 'camelCase',
      fn: (s) => words(s).map((w, i) => (i === 0 ? w.toLowerCase() : cap(w))).join(''),
    },
    { label: 'snake_case', fn: (s) => words(s).map((w) => w.toLowerCase()).join('_') },
    { label: 'kebab-case', fn: (s) => words(s).map((w) => w.toLowerCase()).join('-') },
    {
      label: 'Remove Duplicate Lines',
      fn: (s) => Array.from(new Set(s.split(/\r?\n/))).join('\n'),
    },
    {
      label: 'Sort Lines A–Z',
      fn: (s) => s.split(/\r?\n/).sort((a, b) => a.localeCompare(b)).join('\n'),
    },
    {
      label: 'Clean Extra Spaces',
      fn: (s) =>
        s
          .split(/\r?\n/)
          .map((l) => l.trim().replace(/[ \t]+/g, ' '))
          .join('\n'),
    },
    {
      label: 'Remove Empty Lines',
      fn: (s) =>
        s
          .split(/\r?\n/)
          .filter((l) => l.trim() !== '')
          .join('\n'),
    },
    { label: 'Reverse Text', fn: (s) => Array.from(s).reverse().join('') },
    { label: 'Reverse Lines', fn: (s) => s.split(/\r?\n/).reverse().join('\n') },
  ];

  const apply = (fn: (s: string) => string) => {
    const next = fn(text);
    if (next === text) return;
    setHistory((h) => [...h.slice(-49), text]);
    setText(next);
  };

  const undo = () => {
    setHistory((h) => {
      if (h.length === 0) return h;
      setText(h[h.length - 1]);
      return h.slice(0, -1);
    });
  };

  const handleCopy = () => {
    void copy(text);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900/70">
        {transforms.map((t) => (
          <button
            key={t.label}
            type="button"
            onClick={() => apply(t.fn)}
            className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:border-indigo-400 hover:text-indigo-600 dark:border-zinc-700"
          >
            {t.label}
          </button>
        ))}
        <button
          type="button"
          onClick={undo}
          disabled={history.length === 0}
          className="ml-auto rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium disabled:opacity-40 dark:border-zinc-700"
        >
          Undo
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : failed ? 'Copy failed' : 'Copy'}
        </button>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={14}
        className="w-full rounded-xl border border-zinc-200 bg-white p-4 font-mono text-sm outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
      />
    </div>
  );
}
