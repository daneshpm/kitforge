import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { ArrowDown, ArrowUp, Download, Loader2, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, formatBytes, readFileAsArrayBuffer } from '../../utils/fileUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { friendlyPdfError } from './pdfErrors';

export default function PdfMergeTool() {
  const { recordProcessedFile } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [merging, setMerging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addFiles = (incoming: File[]) => {
    setFiles((prev) => [...prev, ...incoming]);
    setError(null);
  };

  useStagedFiles(addFiles);

  const move = (idx: number, dir: -1 | 1) => {
    const next = [...files];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setFiles(next);
  };

  const mergePdfs = async () => {
    if (files.length < 2) {
      setError('Add at least 2 PDF files to merge.');
      return;
    }
    setMerging(true);
    setError(null);
    try {
      const merged = await PDFDocument.create();
      for (const file of files) {
        const bytes = await readFileAsArrayBuffer(file);
        let doc: PDFDocument;
        try {
          doc = await PDFDocument.load(bytes);
        } catch (loadErr) {
          throw new Error(friendlyPdfError(loadErr, file.name));
        }
        const copied = await merged.copyPages(doc, doc.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      const outBytes = await merged.save();
      files.forEach((f) => recordProcessedFile(f, 'pdf-merge'));
      downloadBlob(new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' }), 'merged-document.pdf');
    } catch (err) {
      setError(friendlyPdfError(err, undefined, 'Failed to merge PDFs.'));
    } finally {
      setMerging(false);
    }
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        multiple
        accept=".pdf,application/pdf"
        acceptedExtensions={['.pdf']}
        acceptedMimeTypes={['application/pdf']}
        onFiles={addFiles}
        label="Drop multiple PDF files to merge (in order)"
      />
      {files.length === 0 && error && <p className="text-xs text-red-600">{error}</p>}

      {files.length > 0 && (
        <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Merge Queue ({files.length} PDFs)</h2>
            <button
              type="button"
              onClick={() => {
                setFiles([]);
                setError(null);
              }}
              className="text-xs text-zinc-500 hover:text-red-600"
            >
              Clear all
            </button>
          </div>

          <ul className="space-y-2">
            {files.map((f, idx) => (
              <li
                key={`${f.name}-${idx}`}
                className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-800/60"
              >
                <div className="min-w-0">
                  <span className="mr-2 font-mono text-xs text-zinc-400">#{idx + 1}</span>
                  <span className="truncate font-medium">{f.name}</span>
                  <span className="ml-2 text-xs text-zinc-500">({formatBytes(f.size)})</span>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                    className="rounded p-1 text-zinc-500 hover:bg-zinc-200 disabled:opacity-30 dark:hover:bg-zinc-700"
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === files.length - 1}
                    onClick={() => move(idx, 1)}
                    className="rounded p-1 text-zinc-500 hover:bg-zinc-200 disabled:opacity-30 dark:hover:bg-zinc-700"
                    aria-label="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFiles(files.filter((_, i) => i !== idx))}
                    className="rounded p-1 text-zinc-500 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-950"
                    aria-label="Remove"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {files.length < 2 && <p className="text-xs text-zinc-500">Add at least one more PDF to enable merging.</p>}
          {error && <p className="text-xs text-red-600">{error}</p>}

          <button
            type="button"
            onClick={mergePdfs}
            disabled={merging || files.length < 2}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {merging ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {merging ? 'Merging...' : 'Merge & Download PDF'}
          </button>
        </div>
      )}
    </div>
  );
}
