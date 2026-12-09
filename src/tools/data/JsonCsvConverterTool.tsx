import { useState } from 'react';
import Papa from 'papaparse';
import { ArrowLeftRight, Check, Copy, Download } from 'lucide-react';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { copyToClipboard, downloadText, readFileAsText } from '../../utils/fileUtils';

export default function JsonCsvConverterTool() {
  const [input, setInput] = useState(
    '[\n  { "name": "KitForge", "category": "Developer", "local": true },\n  { "name": "PDF Merge", "category": "PDF", "local": true }\n]'
  );
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useStagedFiles(async (files) => {
    if (files[0]) setInput(await readFileAsText(files[0]));
  });

  const jsonToCsv = () => {
    setError(null);
    try {
      const parsed = JSON.parse(input);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      setOutput(Papa.unparse(arr));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid JSON');
    }
  };

  const csvToJson = () => {
    setError(null);
    try {
      const res = Papa.parse(input.trim(), { header: true, skipEmptyLines: true, dynamicTyping: true });
      setOutput(JSON.stringify(res.data, null, 2));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid CSV');
    }
  };

  const handleCopy = async () => {
    await copyToClipboard(output);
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
            onClick={() => downloadText(output, output.trim().startsWith('[') ? 'converted.json' : 'converted.csv')}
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
