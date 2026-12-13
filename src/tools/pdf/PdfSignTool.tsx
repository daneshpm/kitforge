import { useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { Download, Eraser, Loader2, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, readFileAsArrayBuffer } from '../../utils/fileUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { friendlyPdfError } from './pdfErrors';

export default function PdfSignTool() {
  const { recordProcessedFile } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [pageIndex, setPageIndex] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [position, setPosition] = useState<'bottom-right' | 'bottom-left' | 'center'>('bottom-right');
  const [noteText, setNoteText] = useState('');
  const [processing, setProcessing] = useState(false);
  const padRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const bounds = useRef<{ minX: number; minY: number; maxX: number; maxY: number } | null>(null);
  const [hasInk, setHasInk] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    try {
      const doc = await PDFDocument.load(await readFileAsArrayBuffer(f));
      setFile(f);
      setTotalPages(doc.getPageCount());
      setPageIndex(doc.getPageCount());
    } catch (err) {
      setError(friendlyPdfError(err, f.name, 'Failed to open PDF.'));
    }
  };

  useStagedFiles(handleFiles);

  // Map a pointer position to canvas pixel coordinates (the canvas is CSS-scaled).
  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = padRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
  };

  const extend = (x: number, y: number) => {
    const b = bounds.current;
    bounds.current = b
      ? { minX: Math.min(b.minX, x), minY: Math.min(b.minY, y), maxX: Math.max(b.maxX, x), maxY: Math.max(b.maxY, y) }
      : { minX: x, minY: y, maxX: x, maxY: y };
  };

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = padRef.current;
    if (!canvas) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    drawing.current = true;
    const { x, y } = point(e);
    const ctx = canvas.getContext('2d')!;
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    // a click without movement still leaves a dot
    ctx.lineTo(x + 0.01, y);
    ctx.stroke();
    extend(x, y);
    setHasInk(true);
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || !padRef.current) return;
    const { x, y } = point(e);
    const ctx = padRef.current.getContext('2d')!;
    ctx.lineTo(x, y);
    ctx.stroke();
    extend(x, y);
  };

  const endDraw = () => {
    drawing.current = false;
  };

  const clearPad = () => {
    if (!padRef.current) return;
    padRef.current.getContext('2d')!.clearRect(0, 0, padRef.current.width, padRef.current.height);
    bounds.current = null;
    setHasInk(false);
  };

  const signPdf = async () => {
    if (!file || !padRef.current) return;
    const b = bounds.current;
    if (!hasInk || !b) {
      setError('Draw your signature in the box first.');
      return;
    }
    setProcessing(true);
    setError(null);
    try {
      const doc = await PDFDocument.load(await readFileAsArrayBuffer(file));
      const targetPage = doc.getPage(Math.min(Math.max(0, pageIndex - 1), doc.getPageCount() - 1));
      const { width, height } = targetPage.getSize();

      // Crop to the drawn ink so the signature keeps its proportions.
      const pad = 6 + 2.5;
      const sx = Math.max(0, Math.floor(b.minX - pad));
      const sy = Math.max(0, Math.floor(b.minY - pad));
      const sw = Math.min(padRef.current.width - sx, Math.ceil(b.maxX - b.minX + pad * 2));
      const sh = Math.min(padRef.current.height - sy, Math.ceil(b.maxY - b.minY + pad * 2));
      const crop = document.createElement('canvas');
      crop.width = Math.max(1, sw);
      crop.height = Math.max(1, sh);
      crop.getContext('2d')!.drawImage(padRef.current, sx, sy, sw, sh, 0, 0, crop.width, crop.height);
      const sigBlob = await new Promise<Blob>((res, rej) =>
        crop.toBlob((blob) => (blob ? res(blob) : rej(new Error('Could not read the signature.'))), 'image/png')
      );
      const sigImg = await doc.embedPng(await sigBlob.arrayBuffer());

      const maxW = Math.min(180, width - 96);
      const maxH = 72;
      const ratio = Math.min(maxW / crop.width, maxH / crop.height);
      const sigW = crop.width * ratio;
      const sigH = crop.height * ratio;

      const x =
        position === 'bottom-left' ? 48 : position === 'bottom-right' ? width - sigW - 48 : (width - sigW) / 2;
      const y = position === 'center' ? (height - sigH) / 2 : 56;

      targetPage.drawImage(sigImg, { x, y, width: sigW, height: sigH });

      if (noteText.trim()) {
        const font = await doc.embedFont(StandardFonts.Helvetica);
        targetPage.drawText(noteText.trim(), {
          x,
          y: Math.max(8, y - 14),
          size: 10,
          font,
          color: rgb(0.25, 0.25, 0.3),
        });
      }

      const out = await doc.save();
      recordProcessedFile(file, 'pdf-sign');
      downloadBlob(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), `signed-${file.name}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setError(
        /WinAnsi|cannot encode/i.test(msg)
          ? 'The annotation contains characters the built-in font cannot draw. Use plain Latin text.'
          : friendlyPdfError(err, file.name, 'Failed to sign PDF.')
      );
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
            onFiles={handleFiles}
            label="Drop a PDF to draw your signature & annotate"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Draw Signature</h2>
              <button
                type="button"
                onClick={clearPad}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium dark:border-zinc-700"
              >
                <Eraser className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
            <canvas
              ref={padRef}
              width={420}
              height={160}
              onPointerDown={startDraw}
              onPointerMove={moveDraw}
              onPointerUp={endDraw}
              onPointerCancel={endDraw}
              className="w-full touch-none rounded-xl border border-zinc-300 bg-white dark:border-zinc-700"
            />
            <p className="text-[11px] text-zinc-500">
              {hasInk ? 'Signature ready.' : 'Draw your signature above using mouse, trackpad, or touch.'}
            </p>
          </div>

          <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">{file.name}</h2>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setHasInk(false);
                  bounds.current = null;
                  setError(null);
                }}
                aria-label="Choose another file"
                title="Choose another file"
                className="rounded-lg border border-zinc-200 p-1.5 text-zinc-500 dark:border-zinc-700"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-zinc-500">Target Page (1–{totalPages})</label>
                <input
                  type="number"
                  min={1}
                  max={totalPages}
                  value={pageIndex}
                  onChange={(e) =>
                    setPageIndex(Math.min(totalPages, Math.max(1, Math.floor(Number(e.target.value)) || 1)))
                  }
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-500">Placement</label>
                <select
                  value={position}
                  onChange={(e) => setPosition(e.target.value as typeof position)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                >
                  <option value="bottom-right">Bottom Right</option>
                  <option value="bottom-left">Bottom Left</option>
                  <option value="center">Center</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs text-zinc-500">Optional Annotation / Date Label</label>
              <input
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="e.g. Signed on 2026-12-09"
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>

            {error && <p className="text-xs text-red-600">{error}</p>}

            <button
              type="button"
              onClick={signPdf}
              disabled={processing || !hasInk}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              Embed Signature &amp; Download PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
