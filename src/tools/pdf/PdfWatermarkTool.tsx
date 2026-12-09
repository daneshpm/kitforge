import { useState } from 'react';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { Download, Loader2, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, readFileAsArrayBuffer } from '../../utils/fileUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

export default function PdfWatermarkTool() {
  const { recordProcessedFile } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('CONFIDENTIAL');
  const [fontSize, setFontSize] = useState(48);
  const [opacity, setOpacity] = useState(0.25);
  const [angle, setAngle] = useState(45);
  const [processing, setProcessing] = useState(false);

  useStagedFiles((files) => files[0] && setFile(files[0]));

  const applyWatermark = async () => {
    if (!file) return;
    setProcessing(true);
    try {
      const doc = await PDFDocument.load(await readFileAsArrayBuffer(file));
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      for (const page of doc.getPages()) {
        const { width, height } = page.getSize();
        const textWidth = font.widthOfTextAtSize(text, fontSize);
        page.drawText(text, {
          x: width / 2 - textWidth / 2.8,
          y: height / 2 - fontSize / 2,
          size: fontSize,
          font,
          color: rgb(0.45, 0.45, 0.5),
          opacity,
          rotate: degrees(angle),
        });
      }
      const out = await doc.save();
      recordProcessedFile(file, 'pdf-watermark');
      downloadBlob(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), `watermarked-${file.name}`);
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
          onFiles={(f) => f[0] && setFile(f[0])}
          label="Drop a PDF to stamp a watermark on every page"
        />
      ) : (
        <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/70">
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
