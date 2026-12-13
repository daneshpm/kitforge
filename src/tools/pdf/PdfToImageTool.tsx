import { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { Download, Loader2, Package, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, readFileAsArrayBuffer } from '../../utils/fileUtils';
import { canvasToBlob } from '../../utils/imageUtils';
import { pdfjsLib } from '../../utils/pdfUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { friendlyPdfError } from './pdfErrors';
import { usePdfPassword } from './usePdfPassword';

export default function PdfToImageTool() {
  const { recordProcessedFile } = useApp();
  const pw = usePdfPassword();
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [scale, setScale] = useState(2);
  const [processing, setProcessing] = useState(false);
  const [pages, setPages] = useState<{ pageNum: number; blob: Blob; url: string }[]>([]);
  const [progress, setProgress] = useState(0);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const urlsRef = useRef<string[]>([]);

  const releaseUrls = () => {
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
  };

  useEffect(() => releaseUrls, []);

  const handleFiles = (files: File[]) => {
    if (files[0]) {
      releaseUrls();
      setFile(files[0]);
      setPages([]);
      setError(null);
    }
  };

  useStagedFiles(handleFiles);

  const convert = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    releaseUrls();
    setPages([]);
    setProgress(0);
    let loadingTask: ReturnType<typeof pdfjsLib.getDocument> | null = null;
    try {
      const buf = await readFileAsArrayBuffer(file);
      const opened = pw.open(new Uint8Array(buf), file.name);
      loadingTask = opened.task;
      const doc = await opened.doc;
      setTotal(doc.numPages);
      const rendered: { pageNum: number; blob: Blob; url: string }[] = [];

      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        const blob = await canvasToBlob(canvas, format, 0.92);
        const url = URL.createObjectURL(blob);
        urlsRef.current.push(url);
        rendered.push({ pageNum: i, blob, url });
        setProgress(i);
        canvas.width = canvas.height = 0;
      }
      recordProcessedFile(file, 'pdf-to-image');
      setPages(rendered);
    } catch (err) {
      releaseUrls();
      setError(friendlyPdfError(err, file.name, 'Failed to render PDF pages.'));
    } finally {
      void loadingTask?.destroy();
      setProcessing(false);
    }
  };

  const downloadZip = async () => {
    setError(null);
    const zip = new JSZip();
    const ext = format === 'image/png' ? 'png' : 'jpg';
    for (const p of pages) zip.file(`page-${p.pageNum}.${ext}`, p.blob);
    downloadBlob(await zip.generateAsync({ type: 'blob' }), 'pdf-images.zip');
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropzone
          accept=".pdf,application/pdf"
          acceptedExtensions={['.pdf']}
          acceptedMimeTypes={['application/pdf']}
          onFiles={handleFiles}
          label="Drop a PDF to export pages as PNG or JPEG"
        />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="text-sm font-semibold">{file.name}</div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={format}
                onChange={(e) => {
                  setFormat(e.target.value as typeof format);
                  setPages([]);
                  releaseUrls();
                }}
                aria-label="Image format"
                className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
              >
                <option value="image/png">PNG</option>
                <option value="image/jpeg">JPEG</option>
              </select>
              <select
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                aria-label="Resolution"
                className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
              >
                <option value={1}>1× (72 DPI)</option>
                <option value={2}>2× (144 DPI)</option>
                <option value={3}>3× (216 DPI)</option>
              </select>
              <button
                type="button"
                onClick={convert}
                disabled={processing}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {processing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {processing ? `Rendering ${progress}/${total || '...'}` : pages.length > 0 ? 'Re-render Pages' : 'Render Pages'}
              </button>
              {pages.length > 0 && (
                <button
                  type="button"
                  onClick={downloadZip}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                >
                  <Package className="h-3.5 w-3.5" />
                  Download ZIP
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  releaseUrls();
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

          {pw.prompt}
      {error && <p className="text-xs text-red-600">{error}</p>}

          {pages.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {pages.map((p) => (
                <div
                  key={p.pageNum}
                  className="overflow-hidden rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <img src={p.url} alt={`Page ${p.pageNum}`} className="w-full rounded-lg border border-zinc-100 dark:border-zinc-800" />
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="text-xs font-medium">Page {p.pageNum}</span>
                    <button
                      type="button"
                      onClick={() =>
                        downloadBlob(p.blob, `page-${p.pageNum}.${format === 'image/png' ? 'png' : 'jpg'}`)
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                    >
                      <Download className="h-3 w-3" />
                      Save
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
