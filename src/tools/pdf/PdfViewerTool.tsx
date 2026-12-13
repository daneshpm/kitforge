import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { PDFDocumentLoadingTask, PDFDocumentProxy } from 'pdfjs-dist';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { formatBytes, readFileAsArrayBuffer } from '../../utils/fileUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { friendlyPdfError } from './pdfErrors';
import { usePdfPassword } from './usePdfPassword';

export default function PdfViewerTool() {
  const { recordProcessedFile } = useApp();
  const pw = usePdfPassword();
  const [file, setFile] = useState<File | null>(null);
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.25);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const taskRef = useRef<PDFDocumentLoadingTask | null>(null);

  const loadPdf = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    try {
      const buf = await readFileAsArrayBuffer(f);
      const { task, doc: docPromise } = pw.open(new Uint8Array(buf), f.name);
      const doc = await docPromise;
      taskRef.current = task;
      setPdfDoc(doc);
      setFile(f);
      setNumPages(doc.numPages);
      setPageNum(1);
      recordProcessedFile(f, 'pdf-viewer');
    } catch (err) {
      setError(friendlyPdfError(err, f.name, 'Failed to open PDF.'));
    }
  };

  useStagedFiles(loadPdf);

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let cancelled = false;
    let task: { cancel: () => void } | null = null;
    pdfDoc
      .getPage(pageNum)
      .then((page) => {
        const canvas = canvasRef.current;
        if (cancelled || !canvas) return;
        const viewport = page.getViewport({ scale });
        const dpr = window.devicePixelRatio || 1;
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const renderTask = page.render({
          canvasContext: ctx,
          viewport,
          canvas,
          transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
        });
        task = renderTask;
        return renderTask.promise;
      })
      .catch((err: unknown) => {
        if ((err as { name?: string })?.name === 'RenderingCancelledException') return;
        if (!cancelled) setError(friendlyPdfError(err, undefined, 'Failed to render page.'));
      });
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [pdfDoc, pageNum, scale]);

  useEffect(() => {
    const task = taskRef.current;
    return () => {
      void task?.destroy();
    };
  }, [pdfDoc]);

  return (
    <div className="space-y-4">
      {!file ? (
        <FileDropzone
          accept=".pdf,application/pdf"
          acceptedExtensions={['.pdf']}
          acceptedMimeTypes={['application/pdf']}
          onFiles={loadPdf}
          label="Drop a PDF file to view locally"
        />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-xs font-medium">
              <span className="font-semibold">{file.name}</span>{' '}
              <span className="text-zinc-500">({formatBytes(file.size)})</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pageNum <= 1}
                onClick={() => setPageNum((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-zinc-200 p-1.5 disabled:opacity-40 dark:border-zinc-700"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-xs font-medium">
                Page {pageNum} of {numPages}
              </span>
              <button
                type="button"
                disabled={pageNum >= numPages}
                onClick={() => setPageNum((p) => Math.min(numPages, p + 1))}
                className="rounded-lg border border-zinc-200 p-1.5 disabled:opacity-40 dark:border-zinc-700"
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setScale((s) => Math.max(0.5, Number((s - 0.25).toFixed(2))))}
                className="rounded-lg border border-zinc-200 p-1.5 dark:border-zinc-700"
                aria-label="Zoom out"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="w-12 text-center text-xs font-medium">{Math.round(scale * 100)}%</span>
              <button
                type="button"
                onClick={() => setScale((s) => Math.min(3, Number((s + 0.25).toFixed(2))))}
                className="rounded-lg border border-zinc-200 p-1.5 dark:border-zinc-700"
                aria-label="Zoom in"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setPdfDoc(null);
                  setNumPages(0);
                  setError(null);
                }}
                className="ml-2 rounded-lg border border-zinc-200 p-1.5 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                aria-label="Reset"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex max-h-[70vh] justify-center overflow-auto rounded-xl border border-zinc-200 bg-zinc-100 p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <canvas ref={canvasRef} className="shadow-md" />
          </div>
        </div>
      )}

      {pw.prompt}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
