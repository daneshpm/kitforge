import { useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { Download, Eraser, Loader2, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, readFileAsArrayBuffer } from '../../utils/fileUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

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

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const doc = await PDFDocument.load(await readFileAsArrayBuffer(f));
    setFile(f);
    setTotalPages(doc.getPageCount());
    setPageIndex(doc.getPageCount());
  };

  useStagedFiles(handleFiles);

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = padRef.current;
    if (!canvas) return;
    drawing.current = true;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d')!;
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || !padRef.current) return;
    const rect = padRef.current.getBoundingClientRect();
    const ctx = padRef.current.getContext('2d')!;
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const endDraw = () => {
    drawing.current = false;
  };

  const clearPad = () => {
    if (!padRef.current) return;
    padRef.current.getContext('2d')!.clearRect(0, 0, padRef.current.width, padRef.current.height);
  };

  const signPdf = async () => {
    if (!file || !padRef.current) return;
    setProcessing(true);
    try {
      const doc = await PDFDocument.load(await readFileAsArrayBuffer(file));
      const targetPage = doc.getPage(Math.min(Math.max(0, pageIndex - 1), doc.getPageCount() - 1));
      const { width, height } = targetPage.getSize();

      const sigBlob = await new Promise<Blob>((res) => padRef.current!.toBlob((b) => res(b!), 'image/png'));
      const sigImg = await doc.embedPng(await sigBlob.arrayBuffer());
      const sigW = 160;
      const sigH = 64;

      const x =
        position === 'bottom-left' ? 48 : position === 'bottom-right' ? width - sigW - 48 : (width - sigW) / 2;
      const y = position === 'center' ? (height - sigH) / 2 : 56;

      targetPage.drawImage(sigImg, { x, y, width: sigW, height: sigH });

      if (noteText.trim()) {
        const font = await doc.embedFont(StandardFonts.Helvetica);
        targetPage.drawText(noteText.trim(), {
          x,
          y: y - 16,
          size: 10,
          font,
          color: rgb(0.25, 0.25, 0.3),
        });
      }

      const out = await doc.save();
      recordProcessedFile(file, 'pdf-sign');
      downloadBlob(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), `signed-${file.name}`);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropzone
          accept=".pdf,application/pdf"
          acceptedExtensions={['.pdf']}
          acceptedMimeTypes={['application/pdf']}
          onFiles={handleFiles}
          label="Drop a PDF to draw your signature & annotate"
        />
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
              onPointerLeave={endDraw}
              className="w-full touch-none rounded-xl border border-zinc-300 bg-white dark:border-zinc-700"
            />
            <p className="text-[11px] text-zinc-500">Draw your signature above using mouse, trackpad, or touch.</p>
          </div>

          <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">{file.name}</h2>
              <button
                type="button"
                onClick={() => setFile(null)}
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
                  onChange={(e) => setPageIndex(Number(e.target.value) || 1)}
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

            <button
              type="button"
              onClick={signPdf}
              disabled={processing}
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
