import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { copyToClipboard, readFileAsArrayBuffer } from '../../utils/fileUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

const ALGOS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const;

async function computeHashes(buffer: ArrayBuffer): Promise<Record<string, string>> {
  const results: Record<string, string> = {};
  for (const algo of ALGOS) {
    const digest = await crypto.subtle.digest(algo, buffer);
    results[algo] = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return results;
}

export default function HashGeneratorTool() {
  const [text, setText] = useState('KitForge local crypto');
  const [fileName, setFileName] = useState<string | null>(null);
  const [hashes, setHashes] = useState<Record<string, string>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (fileName) return;
    const encoded = new TextEncoder().encode(text);
    computeHashes(encoded.buffer as ArrayBuffer).then(setHashes);
  }, [text, fileName]);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setFileName(f.name);
    const buf = await readFileAsArrayBuffer(f);
    setHashes(await computeHashes(buf));
  };

  useStagedFiles(handleFile);

  const copyHash = async (algo: string, val: string) => {
    await copyToClipboard(val);
    setCopiedKey(algo);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className="space-y-5">
      <FileDropzone compact onFiles={handleFile} label="Optional: Drop any file to compute its SHA checksums" />

      {fileName ? (
        <div className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50/50 px-4 py-2.5 text-xs dark:border-indigo-800 dark:bg-indigo-950/30">
          <span>
            Hashing file: <strong>{fileName}</strong>
          </span>
          <button
            type="button"
            onClick={() => setFileName(null)}
            className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Switch to text input
          </button>
        </div>
      ) : (
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-500">Input Text</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-xs outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>
      )}

      <div className="space-y-2.5">
        {ALGOS.map((algo) => (
          <div
            key={algo}
            className="flex flex-col justify-between gap-2 rounded-xl border border-zinc-200 bg-white p-3.5 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-900/70"
          >
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">{algo}</div>
              <div className="mt-0.5 truncate font-mono text-xs text-zinc-800 dark:text-zinc-200">
                {hashes[algo] ?? 'Computing...'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => copyHash(algo, hashes[algo] ?? '')}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium dark:border-zinc-700"
            >
              {copiedKey === algo ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedKey === algo ? 'Copied' : 'Copy'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
