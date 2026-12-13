import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, Loader2, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, formatBytes, readFileAsArrayBuffer } from '../../utils/fileUtils';
import { pdfjsLib } from '../../utils/pdfUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { friendlyPdfError } from './pdfErrors';
import { usePdfPassword } from './usePdfPassword';

export default function PdfCompressTool() {
  const { recordProcessedFile } = useApp();
  const pw = usePdfPassword();
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(0.65);
  const [scale, setScale] = useState(1.2);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<Blob | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = (files: File[]) => {
    if (files[0]) {
      setFile(files[0]);
      setResult(null);
      setNotice(null);
      setError(null);
    }
  };

  useStagedFiles(handleFiles);

  const compressPdf = async () => {
    if (!file) return;
    setProcessing(true);
    setProgress(0);
    setError(null);
    setNotice(null);
    setResult(null);
    let loadingTask: ReturnType<typeof pdfjsLib.getDocument> | null = null;
    try {
      const buf = await readFileAsArrayBuffer(file);
      const opened = pw.open(new Uint8Array(buf.slice(0)), file.name);
      loadingTask = opened.task;
      const pdfDoc = await opened.doc;
      const outDoc = await PDFDocument.create();

      for (let i = 1; i <= pdfDoc.numPages; i++) {
        const page = await pdfDoc.getPage(i);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;

        const jpegDataUrl = canvas.toDataURL('image/jpeg', quality);
        const jpegBytes = await fetch(jpegDataUrl).then((r) => r.arrayBuffer());
        const img = await outDoc.embedJpg(jpegBytes);
        const outPage = outDoc.addPage([viewport.width / scale, viewport.height / scale]);
        outPage.drawImage(img, {
          x: 0,
          y: 0,
          width: outPage.getWidth(),
          height: outPage.getHeight(),
        });
        canvas.width = canvas.height = 0;
        setProgress(Math.round((i / pdfDoc.numPages) * 100));
      }

      const outBytes = await outDoc.save({ useObjectStreams: true });
      const rasterBlob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
      recordProcessedFile(file, 'pdf-compress');
      if (rasterBlob.size < file.size) {
        setResult(rasterBlob);
        setNotice(
          `Reduced by ${Math.round((1 - rasterBlob.size / file.size) * 100)}%. Pages are re-encoded as images, so text will no longer be selectable.`
        );
      } else {
        // Rasterising would make the file larger (typical for text-only PDFs): fall back to a
        // lossless re-save that keeps text and vectors intact.
        let lossless: Blob | null = null;
        try {
          const src = await PDFDocument.load(buf);
          lossless = new Blob([new Uint8Array(await src.save({ useObjectStreams: true }))], { type: 'application/pdf' });
        } catch {
          /* ignore, fall through */
        }
        if (lossless && lossless.size < file.size) {
          setResult(lossless);
          setNotice(`This PDF is mostly text/vector, so it was optimised losslessly (${Math.round((1 - lossless.size / file.size) * 100)}% smaller, text stays selectable).`);
        } else {
          setResult(null);
          setNotice('This PDF is already well optimised: compressing it would not make it smaller, so your original file is unchanged.');
        }
      }
    } catch (err) {
      setError(friendlyPdfError(err, file.name, 'PDF compression failed.'));
    } finally {
      void loadingTask?.destroy();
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
          label="Drop a PDF to compress locally"
        />
      ) : (
        <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold">{file.name}</h2>
              <p className="text-xs text-zinc-500">Original size: {formatBytes(file.size)}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setResult(null);
                setNotice(null);
                setError(null);
              }}
              aria-label="Choose another file"
              title="Choose another file"
              className="rounded-lg border border-zinc-200 p-1.5 text-zinc-500 dark:border-zinc-700"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="flex justify-between text-xs text-zinc-500">
                <span>JPEG Compression Quality</span>
                <span>{Math.round(quality * 100)}%</span>
              </label>
              <input
                type="range"
                min="0.3"
                max="0.95"
                step="0.05"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-1 w-full accent-indigo-600"
              />
            </div>

            <div>
              <label className="flex justify-between text-xs text-zinc-500">
                <span>Render Resolution Scale</span>
                <span>{scale}×</span>
              </label>
              <input
                type="range"
                min="0.75"
                max="2"
                step="0.25"
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="mt-1 w-full accent-indigo-600"
              />
            </div>
          </div>

          {pw.prompt}
      {error && <p className="text-xs text-red-600">{error}</p>}
          {notice && !error && <p className="text-xs text-zinc-600 dark:text-zinc-400">{notice}</p>}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={compressPdf}
              disabled={processing}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {processing && <Loader2 className="h-4 w-4 animate-spin" />}
              {processing ? `Compressing (${progress}%)` : 'Compress PDF'}
            </button>

            {result && (
              <button
                type="button"
                onClick={() => downloadBlob(result, `compressed-${file.name}`)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" />
                Download ({formatBytes(result.size)})
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
