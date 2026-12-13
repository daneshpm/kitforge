import { useState } from 'react';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { Download, Loader2, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, readFileAsArrayBuffer } from '../../utils/fileUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { friendlyPdfError } from './pdfErrors';

export default function PdfWatermarkTool() {
  const { recordProcessedFile } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('CONFIDENTIAL');
  const [fontSize, setFontSize] = useState(48);
  const [opacity, setOpacity] = useState(0.25);
  const [angle, setAngle] = useState(45);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = (files: File[]) => {
    if (files[0]) {
      setFile(files[0]);
      setError(null);
    }
  };

  useStagedFiles(pick);

  const applyWatermark = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    try {
      const label = text.trim();
      const doc = await PDFDocument.load(await readFileAsArrayBuffer(file));
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const rad = (angle * Math.PI) / 180;
      for (const page of doc.getPages()) {
        const { width, height } = page.getSize();
        // Shrink the text if, once rotated, it would not fit inside the page.
        const rawWidth = font.widthOfTextAtSize(label, fontSize);
        const fit = Math.min(
          1,
          (width * 0.95) / Math.max(1e-6, Math.abs(rawWidth * Math.cos(rad)) + Math.abs(fontSize * Math.sin(rad))),
          (height * 0.95) / Math.max(1e-6, Math.abs(rawWidth * Math.sin(rad)) + Math.abs(fontSize * Math.cos(rad)))
        );
        const size = fontSize * fit;
        const tw = font.widthOfTextAtSize(label, size);
        const th = font.heightAtSize(size, { descender: false });
        // pdf-lib rotates around the text origin (bottom-left), so offset so the text's centre
        // lands on the page centre.
        const x = width / 2 - (tw / 2) * Math.cos(rad) + (th / 2) * Math.sin(rad);
        const y = height / 2 - (tw / 2) * Math.sin(rad) - (th / 2) * Math.cos(rad);
        page.drawText(label, {
          x,
          y,
          size,
          font,
          color: rgb(0.45, 0.45, 0.5),
          opacity,
          rotate: degrees(angle),
        });
      }
      const out = await doc.save();
      recordProcessedFile(file, 'pdf-watermark');
      downloadBlob(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), `watermarked-${file.name}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setError(
        /WinAnsi|cannot encode/i.test(msg)
          ? 'The watermark contains characters the built-in font cannot draw. Use plain Latin letters, digits and punctuation.'
          : friendlyPdfError(err, file.name, 'Failed to apply watermark.')
      );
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
          onFiles={pick}
          label="Drop a PDF to stamp a watermark on every page"
        />
      ) : (
        <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">{file.name}</h2>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setError(null);
              }}
              aria-label="Choose another file"
              title="Choose another file"
              className="rounded-lg border border-zinc-200 p-1.5 text-zinc-500 dark:border-zinc-700"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="text-xs text-zinc-500">Watermark Text</label>
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500">Font Size ({fontSize}pt)</label>
              <input
                type="range"
                min="16"
                max="96"
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="mt-2 w-full accent-indigo-600"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500">Opacity ({Math.round(opacity * 100)}%)</label>
              <input
                type="range"
                min="0.05"
                max="0.9"
                step="0.05"
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="mt-2 w-full accent-indigo-600"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500">Angle ({angle}°)</label>
              <input
                type="range"
                min="-90"
                max="90"
                value={angle}
                onChange={(e) => setAngle(Number(e.target.value))}
                className="mt-2 w-full accent-indigo-600"
              />
            </div>
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <button
            type="button"
            onClick={applyWatermark}
            disabled={processing || !text.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Apply Watermark &amp; Download
          </button>
        </div>
      )}
    </div>
  );
}
