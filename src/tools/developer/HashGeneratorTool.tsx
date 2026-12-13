import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { readFileAsArrayBuffer } from '../../utils/fileUtils';
import { useCopy } from './useCopy';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { md5 } from './md5';

const ALGOS = ['MD5', 'SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const;

async function computeHashes(buffer: ArrayBuffer): Promise<Record<string, string>> {
  const results: Record<string, string> = {};
  results['MD5'] = md5(new Uint8Array(buffer));
  for (const algo of ALGOS) {
    if (algo === 'MD5') continue;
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
  const [fileBuf, setFileBuf] = useState<ArrayBuffer | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const { copy } = useCopy();

  useEffect(() => {
    let cancelled = false;
    const data = fileBuf ?? (new TextEncoder().encode(text).buffer as ArrayBuffer);
    computeHashes(data)
      .then((h) => {
        if (!cancelled) setHashes(h);
      })
      .catch(() => {
        if (!cancelled) setFileError('Hashing is unavailable (Web Crypto requires a secure context).');
      });
    return () => {
      cancelled = true;
    };
  }, [text, fileBuf]);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    try {
      setFileError(null);
      const buf = await readFileAsArrayBuffer(f);
      setFileName(f.name);
      setFileBuf(buf);
    } catch (e) {
      setFileError(e instanceof Error ? e.message : 'Could not read file.');
    }
  };

  useStagedFiles(handleFile);

  const copyHash = async (algo: string, val: string) => {
    const ok = await copy(val);
    setCopiedKey(ok ? algo : `!${algo}`);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className="space-y-5">
      <FileDropzone compact onFiles={handleFile} label="Optional: Drop any file to compute its MD5 and SHA checksums" />

      {fileError && <p className="text-xs text-red-600">{fileError}</p>}

      {fileName ? (
        <div className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50/50 px-4 py-2.5 text-xs dark:border-indigo-800 dark:bg-indigo-950/30">
          <span>
            Hashing file: <strong>{fileName}</strong>
          </span>
          <button
            type="button"
            onClick={() => {
              setFileName(null);
              setFileBuf(null);
            }}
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
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">{algo}
                {algo === 'MD5' && (
                  <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] normal-case tracking-normal text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                    insecure / legacy: checksums only
                  </span>
                )}
              </div>
              <div className="mt-0.5 truncate font-mono text-xs text-zinc-800 dark:text-zinc-200">
                {hashes[algo] ?? 'Computing...'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => copyHash(algo, hashes[algo] ?? '')}
              disabled={!hashes[algo]}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium dark:border-zinc-700"
            >
              {copiedKey === algo ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedKey === algo ? 'Copied' : copiedKey === `!${algo}` ? 'Copy failed' : 'Copy'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
