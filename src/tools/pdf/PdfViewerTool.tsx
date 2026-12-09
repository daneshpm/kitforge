import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { formatBytes, readFileAsArrayBuffer } from '../../utils/fileUtils';
import { pdfjsLib } from '../../utils/pdfUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

export default function PdfViewerTool() {
  const { recordProcessedFile } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.25);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const loadPdf = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    try {
      const buf = await readFileAsArrayBuffer(f);
      const doc = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
      setFile(f);
      setPdfDoc(doc);
      setNumPages(doc.numPages);
      setPageNum(1);
      recordProcessedFile(f, 'pdf-viewer');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to open PDF.');
    }
  };

  useStagedFiles(loadPdf);

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let cancelled = false;
    pdfDoc.getPage(pageNum).then((page) => {
      if (cancelled || !canvasRef.current) return;
      const viewport = page.getViewport({ scale });
      const canvas = canvasRef.current;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d')!;
      page.render({ canvasContext: ctx, viewport, canvas }).promise.catch(() => {});
    });
    return () => {
      cancelled = true;
    };
  }, [pdfDoc, pageNum, scale]);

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

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
