import { useState } from 'react';
import Papa from 'papaparse';
import { ArrowLeftRight, Check, Copy, Download } from 'lucide-react';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { flatten, unflatten } from './jsonFlatten';
import { copyToClipboard, downloadText, readFileAsText } from '../../utils/fileUtils';


export default function JsonCsvConverterTool() {
  const [input, setInput] = useState(
    '[\n  { "name": "KitForge", "category": "Developer", "local": true },\n  { "name": "PDF Merge", "category": "PDF", "local": true }\n]'
  );
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [mode, setMode] = useState<'csv' | 'json'>('csv');

  useStagedFiles(async (files) => {
    if (files[0]) {
      try {
        setInput(await readFileAsText(files[0]));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to read file.');
      }
    }
  });

  const jsonToCsv = () => {
    setError(null);
    try {
      if (!input.trim()) throw new Error('Input is empty.');
      const parsed = JSON.parse(input.replace(/^\uFEFF/, ''));
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      const rows = arr.map((item) => {
        const flat: Record<string, string | number | boolean | null> = {};
        if (item && typeof item === 'object' && !Array.isArray(item)) flatten(item, '', flat);
        else flat.value = Array.isArray(item) ? JSON.stringify(item) : ((item ?? null) as string | number | boolean | null);
        return flat;
      });
      const fields: string[] = [];
      for (const r of rows) for (const k of Object.keys(r)) if (!fields.includes(k)) fields.push(k);
      setOutput(Papa.unparse({ fields, data: rows.map((r) => fields.map((f) => r[f] ?? '')) }));
      setMode('csv');
    } catch (err) {
      setOutput('');
      setError(err instanceof Error ? `Invalid JSON: ${err.message}` : 'Invalid JSON');
    }
  };

  const csvToJson = () => {
    setError(null);
    try {
      const text = input.replace(/^\uFEFF/, '').trim();
      if (!text) throw new Error('Input is empty.');
      const res = Papa.parse<Record<string, unknown>>(text, {
        header: true,
        skipEmptyLines: 'greedy',
        dynamicTyping: (field) => typeof field === 'string',
        transformHeader: (h) => h.trim(),
      });
      const fatal = res.errors.find((e) => e.type === 'Quotes');
      if (fatal) throw new Error(`${fatal.message} (row ${fatal.row ?? '?'})`);
      setOutput(JSON.stringify(res.data.map(unflatten), null, 2));
      setMode('json');
    } catch (err) {
      setOutput('');
      setError(err instanceof Error ? err.message : 'Invalid CSV');
    }
  };

  const handleCopy = async () => {
    if (!(await copyToClipboard(output))) {
      setError('Copy failed: clipboard unavailable.');
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={jsonToCsv}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            JSON → CSV
          </button>
          <button
            type="button"
            onClick={csvToJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3.5 py-1.5 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            CSV → JSON
          </button>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!output}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium disabled:opacity-40 dark:border-zinc-700"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() => downloadText(output, mode === 'json' ? 'converted.json' : 'converted.csv', mode === 'json' ? 'application/json' : 'text/csv;charset=utf-8')}
            disabled={!output}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium disabled:opacity-40 dark:border-zinc-700"
          >
            <Download className="h-3.5 w-3.5" />
            Save
          </button>
        </div>
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={14}
          className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-xs outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
        />
        <textarea
          value={output}
          readOnly
          rows={14}
          placeholder="Converted output..."
          className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 font-mono text-xs outline-none dark:border-zinc-800 dark:bg-zinc-900/60"
        />
      </div>
    </div>
  );
}
