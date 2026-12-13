import { useEffect, useRef, useState } from 'react';
import imageCompression from 'browser-image-compression';
import JSZip from 'jszip';
import { Download, Loader2, Package, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, formatBytes } from '../../utils/fileUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

interface CompressedItem {
  original: File;
  compressed: Blob;
  previewUrl: string;
}

export default function ImageCompressorTool() {
  const { recordProcessedFile } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [maxSizeMB, setMaxSizeMB] = useState(1);
  const [maxWidthOrHeight, setMaxWidthOrHeight] = useState(1920);
  const [quality, setQuality] = useState(0.8);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<CompressedItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const urlsRef = useRef<string[]>([]);
  const revokeAll = () => {
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
  };
  useEffect(() => revokeAll, []);

  const handleFiles = (incoming: File[]) => {
    revokeAll();
    setFiles(incoming);
    setResults([]);
    setError(null);
    setProgress(0);
  };

  useStagedFiles(handleFiles);

  const compressAll = async () => {
    if (files.length === 0) return;
    setProcessing(true);
    setError(null);
    setProgress(0);
    revokeAll();
    setResults([]);
    const nextResults: CompressedItem[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const compressed = await imageCompression(file, {
          maxSizeMB,
          maxWidthOrHeight,
          initialQuality: quality,
          useWebWorker: false,
        });
        recordProcessedFile(file, 'image-compressor');
        const previewUrl = URL.createObjectURL(compressed);
        urlsRef.current.push(previewUrl);
        nextResults.push({ original: file, compressed, previewUrl });
        setProgress(Math.round(((i + 1) / files.length) * 100));
      }
      setResults(nextResults);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Compression failed.');
    } finally {
      setProcessing(false);
    }
  };

  const downloadZip = async () => {
    const zip = new JSZip();
    const used = new Set<string>();
    for (const item of results) {
      let name = item.original.name;
      for (let n = 2; used.has(name); n++) name = name.replace(/(\.[^.]*)?$/, `-${n}$1`);
      used.add(name);
      zip.file(name, item.compressed);
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(blob, 'compressed-images.zip');
  };

  const reset = () => {
    revokeAll();
    setFiles([]);
    setResults([]);
    setError(null);
    setProgress(0);
  };

  const totalOrig = results.reduce((acc, r) => acc + r.original.size, 0);
  const totalComp = results.reduce((acc, r) => acc + r.compressed.size, 0);

  return (
    <div className="space-y-6">
      <FileDropzone
        multiple
        accept="image/png,image/jpeg,image/webp"
        acceptedExtensions={['.png', '.jpg', '.jpeg', '.webp']}
        acceptedMimeTypes={['image/png', 'image/jpeg', 'image/webp']}
        onFiles={handleFiles}
        label="Drop PNG, JPEG, or WebP images to compress"
      />

      {files.length > 0 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <h2 className="text-sm font-semibold">Compression Settings</h2>
            <div>
              <label className="flex justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
                <span>Quality</span>
                <span>{Math.round(quality * 100)}%</span>
              </label>
              <input
                type="range"
                min="0.1"
                max="1"
                step="0.05"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-1 w-full accent-indigo-600"
              />
            </div>

            <div>
              <label className="flex justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
                <span>Target Max Size (MB)</span>
                <span>{maxSizeMB} MB</span>
              </label>
              <input
                type="range"
                min="0.1"
                max="10"
                step="0.1"
                value={maxSizeMB}
                onChange={(e) => setMaxSizeMB(Number(e.target.value))}
                className="mt-1 w-full accent-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Max Dimension (px)
              </label>
              <input
                type="number"
                min={200}
                max={8000}
                value={maxWidthOrHeight}
                onChange={(e) => setMaxWidthOrHeight(Number(e.target.value) || 1920)}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={compressAll}
                disabled={processing || files.length === 0}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {processing ? `Compressing ${progress}%` : `Compress ${files.length} Image${files.length > 1 ? 's' : ''}`}
              </button>
              <button
                type="button"
                onClick={reset}
                className="rounded-xl border border-zinc-200 p-2 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                aria-label="Reset"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-2">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </div>
            )}

            {results.length > 0 ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                  <div className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                    Total: {formatBytes(totalOrig)} → {formatBytes(totalComp)} (
                    {Math.max(0, Math.round((1 - totalComp / Math.max(1, totalOrig)) * 100))}% saved)
                  </div>
                  {results.length > 1 && (
                    <button
                      type="button"
                      onClick={downloadZip}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                    >
                      <Package className="h-3.5 w-3.5" />
                      Download All (ZIP)
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {results.map((item, idx) => {
                    const savedPct = Math.round((1 - item.compressed.size / Math.max(1, item.original.size)) * 100);
                    return (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900/70"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={item.previewUrl}
                            alt={item.original.name}
                            className="h-12 w-12 rounded-lg object-cover ring-1 ring-zinc-200 dark:ring-zinc-700"
                          />
                          <div className="min-w-0">
                            <div className="truncate text-sm font-medium">{item.original.name}</div>
                            <div className="text-xs text-zinc-500">
                              {formatBytes(item.original.size)} → {formatBytes(item.compressed.size)}{' '}
                              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                ({savedPct > 0 ? `-${savedPct}%` : 'optimized'})
                              </span>
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => downloadBlob(item.compressed, item.original.name)}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Queued Files ({files.length})
                </div>
                <ul className="space-y-1.5 text-sm">
                  {files.map((f, i) => (
                    <li key={i} className="flex justify-between text-zinc-700 dark:text-zinc-300">
                      <span className="truncate">{f.name}</span>
                      <span className="shrink-0 text-xs text-zinc-400">{formatBytes(f.size)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
