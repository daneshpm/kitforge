import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyToClipboard } from '../../utils/fileUtils';

export default function TextTransformTool() {
  const [text, setText] = useState('banana\napple\ncherry\napple\n  extra   spaces  ');
  const [copied, setCopied] = useState(false);

  const transforms: { label: string; fn: (s: string) => string }[] = [
    { label: 'UPPERCASE', fn: (s) => s.toUpperCase() },
    { label: 'lowercase', fn: (s) => s.toLowerCase() },
    {
      label: 'Title Case',
      fn: (s) => s.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()),
    },
    {
      label: 'Remove Duplicate Lines',
      fn: (s) => Array.from(new Set(s.split('\n'))).join('\n'),
    },
    {
      label: 'Sort Lines A–Z',
      fn: (s) => s.split('\n').sort((a, b) => a.localeCompare(b)).join('\n'),
    },
    {
      label: 'Clean Extra Spaces',
      fn: (s) =>
        s
          .split('\n')
          .map((l) => l.trim().replace(/\s+/g, ' '))
          .filter(Boolean)
          .join('\n'),
    },
    { label: 'Reverse Text', fn: (s) => s.split('').reverse().join('') },
    { label: 'Reverse Lines', fn: (s) => s.split('\n').reverse().join('\n') },
  ];

  const handleCopy = async () => {
    await copyToClipboard(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900/70">
        {transforms.map((t) => (
          <button
            key={t.label}
            type="button"
            onClick={() => setText(t.fn(text))}
            className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:border-indigo-400 hover:text-indigo-600 dark:border-zinc-700"
          >
            {t.label}
          </button>
        ))}
        <button
          type="button"
          onClick={handleCopy}
          className="ml-auto inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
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
