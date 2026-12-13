import { useState } from 'react';
import JSZip from 'jszip';
import { PDFDocument, degrees } from 'pdf-lib';
import { Download, Loader2, RotateCcw, RotateCw, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, formatBytes, readFileAsArrayBuffer } from '../../utils/fileUtils';
import { parsePageRange } from '../../utils/pdfUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { friendlyPdfError } from './pdfErrors';

interface PageItem {
  index: number; // 0-based original index
  rotation: number;
  deleted: boolean;
}

export default function PdfSplitTool() {
  const { recordProcessedFile } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [rangeInput, setRangeInput] = useState('1-2');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPdf = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    try {
      const buf = await readFileAsArrayBuffer(f);
      const doc = await PDFDocument.load(buf);
      const count = doc.getPageCount();
      setFile(f);
      setPages(Array.from({ length: count }, (_, i) => ({ index: i, rotation: 0, deleted: false })));
      setRangeInput(count > 1 ? `1-${Math.min(2, count)}` : '1');
      recordProcessedFile(f, 'pdf-split');
    } catch (err) {
      setError(friendlyPdfError(err, f.name, 'Failed to parse PDF.'));
    }
  };

  useStagedFiles(loadPdf);

  const exportOrganized = async () => {
    if (!file) return;
    const activePages = pages.filter((p) => !p.deleted);
    if (activePages.length === 0) {
      setError('At least one page must remain.');
      return;
    }
    if (activePages.length === pages.length && pages.every((p) => p.rotation === 0)) {
      setError('Nothing to change yet: remove or rotate at least one page first.');
      return;
    }
    setProcessing(true);
    setError(null);
    try {
      const srcBytes = await readFileAsArrayBuffer(file);
      const srcDoc = await PDFDocument.load(srcBytes);
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(
        srcDoc,
        activePages.map((p) => p.index)
      );
      copied.forEach((page, idx) => {
        if (activePages[idx].rotation !== 0) {
          page.setRotation(degrees((page.getRotation().angle + activePages[idx].rotation) % 360));
        }
        outDoc.addPage(page);
      });
      const out = await outDoc.save();
      downloadBlob(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), `organized-${file.name}`);
    } catch (err) {
      setError(friendlyPdfError(err, file.name, 'Export failed.'));
    } finally {
      setProcessing(false);
    }
  };

  const extractRange = async () => {
    if (!file) return;
    const selected = parsePageRange(rangeInput, pages.length);
    if (selected.length === 0) {
      setError('Enter valid page numbers or ranges (e.g. 1-3, 5).');
      return;
    }
    setProcessing(true);
    setError(null);
    try {
      const srcDoc = await PDFDocument.load(await readFileAsArrayBuffer(file));
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(
        srcDoc,
        selected.map((n) => n - 1)
      );
      copied.forEach((p) => outDoc.addPage(p));
      const out = await outDoc.save();
      downloadBlob(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), `extracted-${file.name}`);
    } catch (err) {
      setError(friendlyPdfError(err, file.name, 'Extraction failed.'));
    } finally {
      setProcessing(false);
    }
  };

  const splitAllToZip = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    try {
      const srcDoc = await PDFDocument.load(await readFileAsArrayBuffer(file));
      const zip = new JSZip();
      for (let i = 0; i < srcDoc.getPageCount(); i++) {
        const single = await PDFDocument.create();
        const [p] = await single.copyPages(srcDoc, [i]);
        single.addPage(p);
        zip.file(`page-${i + 1}.pdf`, await single.save());
      }
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(zipBlob, `${file.name.replace(/\.pdf$/i, '')}-pages.zip`);
    } catch (err) {
      setError(friendlyPdfError(err, file.name, 'Split failed.'));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <div className="space-y-3">
          <FileDropzone
            accept=".pdf,application/pdf"
            acceptedExtensions={['.pdf']}
            acceptedMimeTypes={['application/pdf']}
            onFiles={loadPdf}
            label="Drop a PDF to split, extract, remove, or rotate pages"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div>
              <div className="text-sm font-semibold">{file.name}</div>
              <div className="text-xs text-zinc-500">
                {pages.length} pages • {formatBytes(file.size)}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={splitAllToZip}
                disabled={processing}
                className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
              >
                Split All into ZIP
              </button>
              <button
                type="button"
                onClick={exportOrganized}
                disabled={processing || pages.every((p) => p.deleted)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {processing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                Export Organized PDF
              </button>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setPages([]);
                  setError(null);
                }}
                aria-label="Choose another file"
                title="Choose another file"
                className="rounded-lg border border-zinc-200 p-1.5 text-zinc-500 dark:border-zinc-700"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Extract Range */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Extract Page Range:</label>
            <input
              type="text"
              value={rangeInput}
              onChange={(e) => setRangeInput(e.target.value)}
              placeholder="e.g. 1-3, 5"
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
            />
            <button
              type="button"
              onClick={extractRange}
              disabled={processing}
              className="rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
            >
              Extract Range PDF
            </button>
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}

          {/* Page Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6">
            {pages.map((p, idx) => (
              <div
                key={p.index}
                className={`rounded-xl border p-3 text-center transition-opacity ${
                  p.deleted
                    ? 'border-red-200 bg-red-50/40 opacity-50 dark:border-red-900/40 dark:bg-red-950/20'
                    : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
                }`}
              >
                <div className="text-xs font-semibold">Page {p.index + 1}</div>
                <div className="mt-1 text-[11px] text-zinc-400">Rot: {p.rotation}°</div>
                <div className="mt-3 flex justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setPages((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, rotation: (item.rotation + 90) % 360 } : item))
                      )
                    }
                    className="rounded border border-zinc-200 p-1 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300"
                    title="Rotate 90°"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPages((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, deleted: !item.deleted } : item))
                      )
                    }
                    className={`rounded border p-1 ${
                      p.deleted
                        ? 'border-emerald-300 text-emerald-600'
                        : 'border-zinc-200 text-red-500 hover:bg-red-50 dark:border-zinc-700'
                    }`}
                    title={p.deleted ? 'Restore' : 'Remove'}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
