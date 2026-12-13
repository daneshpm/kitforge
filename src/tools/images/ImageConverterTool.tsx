import { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { Download, Loader2, Package, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, formatBytes } from '../../utils/fileUtils';
import { canvasToBlob, loadImageFromFile } from '../../utils/imageUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

type OutputFormat = 'image/png' | 'image/jpeg' | 'image/webp' | 'image/bmp';

const FORMAT_META: Record<OutputFormat, { label: string; ext: string }> = {
  'image/png': { label: 'PNG', ext: '.png' },
  'image/jpeg': { label: 'JPEG', ext: '.jpg' },
  'image/webp': { label: 'WebP', ext: '.webp' },
  'image/bmp': { label: 'BMP', ext: '.bmp' },
};

// Chrome cannot encode image/bmp through canvas.toBlob (it silently returns PNG), so encode BMP by hand.
function canvasToBmp(canvas: HTMLCanvasElement): Blob {
  const w = canvas.width;
  const h = canvas.height;
  const data = canvas.getContext('2d')!.getImageData(0, 0, w, h).data;
  const rowSize = w * 4;
  const pixelBytes = rowSize * h;
  const buf = new ArrayBuffer(54 + pixelBytes);
  const v = new DataView(buf);
  v.setUint8(0, 0x42);
  v.setUint8(1, 0x4d);
  v.setUint32(2, 54 + pixelBytes, true);
  v.setUint32(10, 54, true);
  v.setUint32(14, 40, true);
  v.setInt32(18, w, true);
  v.setInt32(22, h, true);
  v.setUint16(26, 1, true);
  v.setUint16(28, 32, true);
  v.setUint32(30, 0, true);
  v.setUint32(34, pixelBytes, true);
  v.setInt32(38, 2835, true);
  v.setInt32(42, 2835, true);
  const out = new Uint8Array(buf);
  let o = 54;
  for (let y = h - 1; y >= 0; y--) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      out[o++] = data[i + 2];
      out[o++] = data[i + 1];
      out[o++] = data[i];
      out[o++] = data[i + 3];
    }
  }
  return new Blob([buf], { type: 'image/bmp' });
}

export default function ImageConverterTool() {
  const { recordProcessedFile } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<OutputFormat>('image/webp');
  const [quality, setQuality] = useState(0.9);
  const [processing, setProcessing] = useState(false);
  const [outputs, setOutputs] = useState<{ name: string; blob: Blob; url: string }[]>([]);
  const [error, setError] = useState<string | null>(null);

  const urlsRef = useRef<string[]>([]);
  const revokeAll = () => {
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
  };
  useEffect(() => revokeAll, []);

  const handleFiles = (incoming: File[]) => {
    revokeAll();
    setFiles(incoming);
    setOutputs([]);
    setError(null);
  };

  useStagedFiles(handleFiles);

  const convertAll = async () => {
    if (files.length === 0) return;
    setProcessing(true);
    setError(null);
    revokeAll();
    setOutputs([]);
    const converted: { name: string; blob: Blob; url: string }[] = [];
    const usedNames = new Set<string>();

    try {
      for (const file of files) {
        const { img, url } = await loadImageFromFile(file);
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D context unavailable.');
        if (format === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);

        const blob = format === 'image/bmp' ? canvasToBmp(canvas) : await canvasToBlob(canvas, format, quality);
        if (blob.type !== format) {
          throw new Error(`Your browser cannot encode ${FORMAT_META[format].label}. Try PNG or JPEG.`);
        }
        const base = file.name.replace(/\.[^.]+$/, '');
        let outName = `${base}${FORMAT_META[format].ext}`;
        for (let n = 2; usedNames.has(outName); n++) outName = `${base}-${n}${FORMAT_META[format].ext}`;
        usedNames.add(outName);
        recordProcessedFile(file, 'image-converter');
        const outUrl = URL.createObjectURL(blob);
        urlsRef.current.push(outUrl);
        converted.push({ name: outName, blob, url: outUrl });
      }
      setOutputs(converted);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed.');
    } finally {
      setProcessing(false);
    }
  };

  const downloadZip = async () => {
    const zip = new JSZip();
    for (const item of outputs) zip.file(item.name, item.blob);
    const blob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(blob, `converted-${FORMAT_META[format].ext.slice(1)}.zip`);
  };

  const reset = () => {
    revokeAll();
    setFiles([]);
    setOutputs([]);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        multiple
        accept="image/*"
        acceptedMimeTypes={['image/*']}
        acceptedExtensions={['.png', '.jpg', '.jpeg', '.webp', '.bmp', '.gif']}
        onFiles={handleFiles}
        label="Drop images to convert format"
      />

      {files.length > 0 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <h2 className="text-sm font-semibold">Output Format</h2>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(FORMAT_META) as OutputFormat[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setFormat(key);
                    revokeAll();
                    setOutputs([]);
                  }}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    format === key
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-300'
                      : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800'
                  }`}
                >
                  {FORMAT_META[key].label}
                </button>
              ))}
            </div>

            {(format === 'image/jpeg' || format === 'image/webp') && (
              <div>
                <label className="flex justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  <span>Quality</span>
                  <span>{Math.round(quality * 100)}%</span>
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.05"
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="mt-1 w-full accent-indigo-600"
                />
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={convertAll}
                disabled={processing || files.length === 0}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {processing && <Loader2 className="h-4 w-4 animate-spin" />}
                Convert {files.length} File{files.length > 1 ? 's' : ''}
              </button>
              <button
                type="button"
                onClick={reset}
                aria-label="Reset"
                className="rounded-xl border border-zinc-200 p-2 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-2">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </div>
            )}

            {outputs.length > 0 ? (
              <>
                {outputs.length > 1 && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={downloadZip}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                    >
                      <Package className="h-3.5 w-3.5" />
                      Download All (ZIP)
                    </button>
                  </div>
                )}
                {outputs.map((out, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900/70"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <img src={out.url} alt={out.name} className="h-12 w-12 rounded-lg object-cover" />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">{out.name}</div>
                        <div className="text-xs text-zinc-500">{formatBytes(out.blob.size)}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadBlob(out.blob, out.name)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>
                  </div>
                ))}
              </>
            ) : (
              <div className="rounded-xl border border-zinc-200 bg-white p-4 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/70">
                {files.length} image(s) ready to convert to {FORMAT_META[format].label}.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
