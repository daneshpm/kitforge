import { useState } from 'react';
import JSZip from 'jszip';
import { Download, FileArchive, Loader2, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, formatBytes, readFileAsArrayBuffer } from '../../utils/fileUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

interface ZipEntry {
  name: string;
  dir: boolean;
  size: number;
  getBlob: () => Promise<Blob>;
}

export default function ZipTool() {
  const { recordProcessedFile } = useApp();
  const [mode, setMode] = useState<'create' | 'extract'>('create');
  const [filesToZip, setFilesToZip] = useState<File[]>([]);
  const [archiveName, setArchiveName] = useState('kitforge-archive.zip');
  const [zipEntries, setZipEntries] = useState<ZipEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [zipName, setZipName] = useState<string | null>(null);

  const inspectZip = async (file: File) => {
    setBusy(true);
    setError(null);
    setZipEntries([]);
    setZipName(file.name);
    try {
      const buf = await readFileAsArrayBuffer(file);
      const zip = await JSZip.loadAsync(buf);
      const entries: ZipEntry[] = [];
      zip.forEach((relativePath, entry) => {
        entries.push({
          name: relativePath,
          dir: entry.dir,
          size: (entry as unknown as { _data?: { uncompressedSize?: number } })._data?.uncompressedSize ?? 0,
          getBlob: () => entry.async('blob'),
        });
      });
      setZipEntries(entries.filter((e) => !e.dir));
      recordProcessedFile(file, 'zip-archive');
    } catch {
      setError(`"${file.name}" is not a valid ZIP archive, or it is corrupt or password-protected.`);
    } finally {
      setBusy(false);
    }
  };

  const handleIncoming = async (files: File[]) => {
    if (files.length === 1 && files[0].name.toLowerCase().endsWith('.zip')) {
      setMode('extract');
      await inspectZip(files[0]);
    } else {
      setMode('create');
      setFilesToZip((prev) => [...prev, ...files]);
    }
  };

  useStagedFiles(handleIncoming);

  const createZip = async () => {
    if (filesToZip.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const zip = new JSZip();
      const used = new Set<string>();
      for (const f of filesToZip) {
        let name = f.name;
        for (let n = 2; used.has(name); n++) name = f.name.replace(/(\.[^.]*)?$/, `-${n}$1`);
        used.add(name);
        zip.file(name, f);
        recordProcessedFile(f, 'zip-archive');
      }
      const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
      const base = archiveName.trim().replace(/[\\/:*?"<>|]/g, '_') || 'kitforge-archive';
      downloadBlob(blob, base.toLowerCase().endsWith('.zip') ? base : `${base}.zip`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build ZIP.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setMode('create');
            setError(null);
          }}
          className={`rounded-xl px-4 py-2 text-xs font-semibold ${
            mode === 'create' ? 'bg-indigo-600 text-white' : 'border border-zinc-200 dark:border-zinc-800'
          }`}
        >
          Create ZIP
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('extract');
            setError(null);
          }}
          className={`rounded-xl px-4 py-2 text-xs font-semibold ${
            mode === 'extract' ? 'bg-indigo-600 text-white' : 'border border-zinc-200 dark:border-zinc-800'
          }`}
        >
          Extract ZIP
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      {mode === 'create' ? (
        <div className="space-y-4">
          <FileDropzone
            multiple
            onFiles={(files) => setFilesToZip((prev) => [...prev, ...files])}
            label="Drop files to bundle into a ZIP archive"
          />

          {filesToZip.length > 0 && (
            <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <input
                  type="text"
                  value={archiveName}
                  onChange={(e) => setArchiveName(e.target.value)}
                  className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                />
                <button
                  type="button"
                  onClick={() => setFilesToZip([])}
                  disabled={busy}
                  className="rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                >
                  Clear all
                </button>
                <button
                  type="button"
                  onClick={createZip}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileArchive className="h-4 w-4" />}
                  Build &amp; Download ZIP ({filesToZip.length} files)
                </button>
              </div>
              <ul className="space-y-1.5 text-xs">
                {filesToZip.map((f, i) => (
                  <li key={i} className="flex items-center justify-between rounded bg-zinc-50 px-3 py-2 dark:bg-zinc-800/60">
                    <span className="truncate font-medium">
                      {f.name} ({formatBytes(f.size)})
                    </span>
                    <button
                      type="button"
                      onClick={() => setFilesToZip(filesToZip.filter((_, idx) => idx !== i))}
                      className="text-zinc-400 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <FileDropzone
            accept=".zip,application/zip"
            acceptedExtensions={['.zip']}
            onFiles={(files) => files[0] && inspectZip(files[0])}
            label="Drop a .zip archive to inspect and extract files"
          />

          {busy && <p className="text-xs text-zinc-500">Reading archive…</p>}
          {zipName && !busy && !error && zipEntries.length === 0 && (
            <p className="text-xs text-zinc-500">"{zipName}" contains no files.</p>
          )}
          {zipEntries.length > 0 && (
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 text-xs font-semibold text-zinc-500">
                Archive Contents ({zipEntries.length} files)
              </div>
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {zipEntries.map((entry) => (
                  <li key={entry.name} className="flex items-center justify-between py-2 text-xs">
                    <span className="truncate font-mono">
                      {entry.name}
                      {entry.size > 0 && <span className="ml-2 text-zinc-400">{formatBytes(entry.size)}</span>}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const blob = await entry.getBlob();
                          downloadBlob(blob, entry.name.split('/').pop() || 'file');
                        } catch {
                          setError(`Could not extract "${entry.name}".`);
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-2.5 py-1 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    >
                      <Download className="h-3 w-3" />
                      Extract
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
