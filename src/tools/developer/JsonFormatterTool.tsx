import { useState } from 'react';
import { Check, Copy, Download, Minimize2, Sparkles, Trash2 } from 'lucide-react';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { copyToClipboard, downloadText, readFileAsText } from '../../utils/fileUtils';

const SAMPLE_JSON = `{
  "service": "KitForge",
  "version": 1,
  "localOnly": true,
  "features": ["images", "pdf", "developer", "data"]
}`;

function sortKeysDeep(val: unknown): unknown {
  if (Array.isArray(val)) return val.map(sortKeysDeep);
  if (val !== null && typeof val === 'object') {
    return Object.keys(val as Record<string, unknown>)
      .sort()
      .reduce<Record<string, unknown>>((acc, k) => {
        acc[k] = sortKeysDeep((val as Record<string, unknown>)[k]);
        return acc;
      }, {});
  }
  return val;
}

export default function JsonFormatterTool() {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [indent, setIndent] = useState(2);
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useStagedFiles(async (files) => {
    if (files[0]) {
      const txt = await readFileAsText(files[0]);
      setInput(txt);
    }
  });

  const runFormat = (mode: 'pretty' | 'minify' | 'sort') => {
    setError(null);
    try {
      const parsed = JSON.parse(input);
      if (mode === 'minify') {
        setOutput(JSON.stringify(parsed));
      } else if (mode === 'sort') {
        setOutput(JSON.stringify(sortKeysDeep(parsed), null, indent));
      } else {
        setOutput(JSON.stringify(parsed, null, indent));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid JSON syntax');
      setOutput('');
    }
  };

  const handleCopy = async () => {
    await copyToClipboard(output || input);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => runFormat('pretty')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Format / Validate
          </button>
          <button
            type="button"
            onClick={() => runFormat('minify')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            Minify
          </button>
          <button
            type="button"
            onClick={() => runFormat('sort')}
            className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Sort Keys
          </button>
          <select
            value={indent}
            onChange={(e) => setIndent(Number(e.target.value))}
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
          >
            <option value={2}>2 Spaces</option>
            <option value={4}>4 Spaces</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium dark:border-zinc-700"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() => downloadText(output || input, 'formatted.json', 'application/json')}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium dark:border-zinc-700"
          >
            <Download className="h-3.5 w-3.5" />
            Save
          </button>
          <button
            type="button"
            onClick={() => {
              setInput('');
              setOutput('');
              setError(null);
            }}
            className="rounded-lg border border-zinc-200 p-1.5 text-zinc-500 hover:text-red-500 dark:border-zinc-700"
            aria-label="Clear"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 font-mono text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          Syntax Error: {error}
        </div>
      )}

      {!error && output && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2 text-xs font-medium text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
          Valid JSON ({output.split('\n').length} lines, {output.length.toLocaleString()} chars)
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-500">Input JSON</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={16}
            spellCheck={false}
            placeholder="Paste raw JSON here..."
            className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-xs leading-relaxed outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-500">Formatted Output</label>
          <textarea
            value={output}
            readOnly
            rows={16}
            spellCheck={false}
            placeholder="Formatted JSON appears here..."
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 font-mono text-xs leading-relaxed outline-none dark:border-zinc-800 dark:bg-zinc-900/60"
          />
        </div>
      </div>
    </div>
  );
}
