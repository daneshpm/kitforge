import { useEffect, useRef, useState } from 'react';
import { Download, Lock, RotateCcw, Unlock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, formatBytes } from '../../utils/fileUtils';
import { canvasToBlob, loadImageFromFile } from '../../utils/imageUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

export default function ImageResizerTool() {
  const { recordProcessedFile } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [origDims, setOrigDims] = useState({ w: 0, h: 0 });
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [lockAspect, setLockAspect] = useState(true);
  const [result, setResult] = useState<{ blob: Blob; url: string; w: number; h: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const urlsRef = useRef<{ preview: string | null; result: string | null }>({ preview: null, result: null });
  useEffect(
    () => () => {
      if (urlsRef.current.preview) URL.revokeObjectURL(urlsRef.current.preview);
      if (urlsRef.current.result) URL.revokeObjectURL(urlsRef.current.result);
    },
    []
  );

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    let loaded: Awaited<ReturnType<typeof loadImageFromFile>>;
    try {
      loaded = await loadImageFromFile(f);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load image.');
      return;
    }
    const { img, url } = loaded;
    setError(null);
    if (urlsRef.current.preview) URL.revokeObjectURL(urlsRef.current.preview);
    if (urlsRef.current.result) URL.revokeObjectURL(urlsRef.current.result);
    urlsRef.current = { preview: url, result: null };
    setFile(f);
    setPreviewUrl(url);
    setOrigDims({ w: img.naturalWidth, h: img.naturalHeight });
    setWidth(img.naturalWidth);
    setHeight(img.naturalHeight);
    setResult(null);
  };

  useStagedFiles(handleFiles);

  const updateWidth = (w: number) => {
    setWidth(w);
    if (lockAspect && origDims.w > 0) {
      setHeight(Math.max(1, Math.round((w / origDims.w) * origDims.h)));
    }
  };

  const updateHeight = (h: number) => {
    setHeight(h);
    if (lockAspect && origDims.h > 0) {
      setWidth(Math.max(1, Math.round((h / origDims.h) * origDims.w)));
    }
  };

  const applyScale = (pct: number) => {
    setWidth(Math.max(1, Math.round(origDims.w * pct)));
    setHeight(Math.max(1, Math.round(origDims.h * pct)));
  };

  const MAX_DIM = 16384;
  const resize = async () => {
    if (!file || !previewUrl || busy) return;
    setBusy(true);
    setError(null);
    try {
    const { img, url } = await loadImageFromFile(file);
    const canvas = document.createElement('canvas');
    canvas.width = Math.min(MAX_DIM, Math.max(1, Math.round(width)));
    canvas.height = Math.min(MAX_DIM, Math.max(1, Math.round(height)));
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);

    const mime = file.type === 'image/jpeg' || file.type === 'image/webp' ? file.type : 'image/png';
    const blob = await canvasToBlob(canvas, mime, 0.92);
    recordProcessedFile(file, 'image-resizer');
    if (urlsRef.current.result) URL.revokeObjectURL(urlsRef.current.result);
    const resultUrl = URL.createObjectURL(blob);
    urlsRef.current.result = resultUrl;
    setResult({ blob, url: resultUrl, w: canvas.width, h: canvas.height });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Resize failed.');
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (result?.url) URL.revokeObjectURL(result.url);
    urlsRef.current = { preview: null, result: null };
    setFile(null);
    setError(null);
    setPreviewUrl(null);
    setResult(null);
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <div className="space-y-3">
          <FileDropzone
            accept="image/*"
            acceptedMimeTypes={['image/*']}
            acceptedExtensions={['.png', '.jpg', '.jpeg', '.webp']}
            onFiles={handleFiles}
            label="Drop an image to resize"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Dimensions</h2>
              <button
                type="button"
                onClick={() => setLockAspect(!lockAspect)}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2 py-1 text-xs font-medium dark:border-zinc-700"
              >
                {lockAspect ? <Lock className="h-3.5 w-3.5 text-indigo-600" /> : <Unlock className="h-3.5 w-3.5" />}
                {lockAspect ? 'Locked' : 'Unlocked'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-500">Width (px)</label>
                <input
                  type="number"
                  min={1}
                  max={16384}
                  value={width}
                  onChange={(e) => updateWidth(Number(e.target.value) || 1)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-500">Height (px)</label>
                <input
                  type="number"
                  min={1}
                  max={16384}
                  value={height}
                  onChange={(e) => updateHeight(Number(e.target.value) || 1)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
            </div>

            <div>
              <span className="text-xs text-zinc-500">Quick Scale</span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {[0.25, 0.5, 0.75, 1, 1.5, 2].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => applyScale(pct)}
                    className="rounded-md border border-zinc-200 px-2 py-1 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                  >
                    {pct * 100}%
                  </button>
                ))}
              </div>
            </div>

            <div className="text-xs text-zinc-500">
              Original: {origDims.w} × {origDims.h} px ({formatBytes(file.size)})
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={resize}
                disabled={busy}
                className="flex-1 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Resize Image
              </button>
              <button
                type="button"
                onClick={reset}
                className="rounded-xl border border-zinc-200 p-2 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-2">
            {error && file && <p className="text-xs text-red-600">{error}</p>}
            <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100/60 p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <img
                src={result ? result.url : previewUrl ?? ''}
                alt="Preview"
                className="max-h-[380px] max-w-full rounded-lg object-contain shadow-xs"
              />
            </div>

            {result && (
              <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                <span className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                  Resized to {result.w} × {result.h} px ({formatBytes(result.blob.size)})
                </span>
                <button
                  type="button"
                  onClick={() => downloadBlob(result.blob, `resized-${file.name}`)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
