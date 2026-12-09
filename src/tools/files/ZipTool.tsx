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

  const inspectZip = async (file: File) => {
    setBusy(true);
    try {
      const buf = await readFileAsArrayBuffer(file);
      const zip = await JSZip.loadAsync(buf);
      const entries: ZipEntry[] = [];
      zip.forEach((relativePath, entry) => {
        entries.push({
          name: relativePath,
          dir: entry.dir,
          size: 0,
          getBlob: () => entry.async('blob'),
        });
      });
      setZipEntries(entries.filter((e) => !e.dir));
      recordProcessedFile(file, 'zip-archive');
    } finally {
      setBusy(false);
    }
  };

  const createZip = async () => {
    if (filesToZip.length === 0) return;
    setBusy(true);
    try {
      const zip = new JSZip();
      for (const f of filesToZip) {
        zip.file(f.name, f);
        recordProcessedFile(f, 'zip-archive');
      }
      const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
      downloadBlob(blob, archiveName.endsWith('.zip') ? archiveName : `${archiveName}.zip`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setMode('create')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold ${
            mode === 'create' ? 'bg-indigo-600 text-white' : 'border border-zinc-200 dark:border-zinc-800'
          }`}
        >
          Create ZIP
        </button>
        <button
          type="button"
          onClick={() => setMode('extract')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold ${
            mode === 'extract' ? 'bg-indigo-600 text-white' : 'border border-zinc-200 dark:border-zinc-800'
          }`}
        >
          Extract ZIP
        </button>
      </div>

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

          {zipEntries.length > 0 && (
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 text-xs font-semibold text-zinc-500">
                Archive Contents ({zipEntries.length} files)
              </div>
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {zipEntries.map((entry) => (
                  <li key={entry.name} className="flex items-center justify-between py-2 text-xs">
                    <span className="truncate font-mono">{entry.name}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        const blob = await entry.getBlob();
                        downloadBlob(blob, entry.name.split('/').pop() || 'file');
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
