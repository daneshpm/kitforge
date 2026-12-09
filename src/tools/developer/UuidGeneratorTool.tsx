import { useState } from 'react';
import { Check, Copy, RefreshCw } from 'lucide-react';
import { copyToClipboard } from '../../utils/fileUtils';

export default function UuidGeneratorTool() {
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [noHyphens, setNoHyphens] = useState(false);
  const [uuids, setUuids] = useState<string[]>(() => Array.from({ length: 5 }, () => crypto.randomUUID()));
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const list = Array.from({ length: Math.min(200, Math.max(1, count)) }, () => {
      let id: string = crypto.randomUUID();
      if (noHyphens) id = id.replace(/-/g, '');
      if (uppercase) id = id.toUpperCase();
      return id;
    });
    setUuids(list);
  };

  const handleCopy = async () => {
    await copyToClipboard(uuids.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Count</label>
            <input
              type="number"
              min={1}
              max={200}
              value={count}
              onChange={(e) => setCount(Number(e.target.value) || 1)}
              className="w-20 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-800"
            />
          </div>
          <label className="flex items-center gap-1.5 text-xs">
            <input type="checkbox" checked={uppercase} onChange={(e) => setUppercase(e.target.checked)} />
            Uppercase
          </label>
          <label className="flex items-center gap-1.5 text-xs">
            <input type="checkbox" checked={noHyphens} onChange={(e) => setNoHyphens(e.target.checked)} />
            No hyphens
          </label>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={generate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Generate
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 py-2 text-xs font-medium dark:border-zinc-700"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy All'}
          </button>
        </div>
      </div>

      <textarea
        value={uuids.join('\n')}
        readOnly
        rows={Math.min(16, Math.max(5, uuids.length))}
        className="w-full rounded-xl border border-zinc-200 bg-white p-4 font-mono text-sm leading-relaxed outline-none dark:border-zinc-800 dark:bg-zinc-900"
      />
    </div>
  );
}
