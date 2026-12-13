import { useEffect, useRef, useState } from 'react';
import { Download, FlipHorizontal, FlipVertical, RotateCcw, RotateCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, formatBytes } from '../../utils/fileUtils';
import { canvasToBlob, loadImageFromFile } from '../../utils/imageUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

export default function ImageCropperTool() {
  const { recordProcessedFile } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const [crop, setCrop] = useState({ x: 0, y: 0, w: 0, h: 0 });
  const [rotate, setRotate] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; url: string; key: string } | null>(null);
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
    setDims({ w: img.naturalWidth, h: img.naturalHeight });
    setCrop({ x: 0, y: 0, w: img.naturalWidth, h: img.naturalHeight });
    setRotate(0);
    setFlipH(false);
    setFlipV(false);
    setResult(null);
  };

  useStagedFiles(handleFiles);

  const applyAspectPreset = (ratio: number | null) => {
    if (!ratio) {
      setCrop({ x: 0, y: 0, w: dims.w, h: dims.h });
      return;
    }
    let w = dims.w;
    let h = Math.round(w / ratio);
    if (h > dims.h) {
      h = dims.h;
      w = Math.round(h * ratio);
    }
    setCrop({
      x: Math.round((dims.w - w) / 2),
      y: Math.round((dims.h - h) / 2),
      w,
      h,
    });
  };

  // Always keep the crop rectangle inside the image bounds.
  const safeCrop = (() => {
    const x = Math.min(Math.max(0, Math.round(crop.x) || 0), Math.max(0, dims.w - 1));
    const y = Math.min(Math.max(0, Math.round(crop.y) || 0), Math.max(0, dims.h - 1));
    const w = Math.min(Math.max(1, Math.round(crop.w) || 1), Math.max(1, dims.w - x));
    const h = Math.min(Math.max(1, Math.round(crop.h) || 1), Math.max(1, dims.h - y));
    return { x, y, w, h };
  })();
  const settingsKey = JSON.stringify([safeCrop, rotate, flipH, flipV]);
  const visibleResult = result && result.key === settingsKey ? result : null;

  const applyTransform = async () => {
    if (!file || busy) return;
    setBusy(true);
    setError(null);
    try {
    const { img, url } = await loadImageFromFile(file);
    const crop = safeCrop;
    const swap = rotate % 180 !== 0;
    const outW = swap ? crop.h : crop.w;
    const outH = swap ? crop.w : crop.h;

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, outW);
    canvas.height = Math.max(1, outH);
    const ctx = canvas.getContext('2d')!;

    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotate * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(img, crop.x, crop.y, crop.w, crop.h, -crop.w / 2, -crop.h / 2, crop.w, crop.h);
    URL.revokeObjectURL(url);

    const mime = file.type === 'image/jpeg' || file.type === 'image/webp' ? file.type : 'image/png';
    const blob = await canvasToBlob(canvas, mime, 0.92);
    recordProcessedFile(file, 'image-cropper');
    if (urlsRef.current.result) URL.revokeObjectURL(urlsRef.current.result);
    const resultUrl = URL.createObjectURL(blob);
    urlsRef.current.result = resultUrl;
    setResult({ blob, url: resultUrl, key: settingsKey });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Render failed.');
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (result?.url) URL.revokeObjectURL(result.url);
    urlsRef.current = { preview: null, result: null };
    setFile(null);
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
            label="Drop an image to crop, rotate, or flip"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <h2 className="text-sm font-semibold">Crop &amp; Orientation</h2>

            <div>
              <span className="text-xs text-zinc-500">Aspect Presets</span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {[
                  { label: 'Full', ratio: null },
                  { label: '1:1', ratio: 1 },
                  { label: '16:9', ratio: 16 / 9 },
                  { label: '4:3', ratio: 4 / 3 },
                  { label: '3:2', ratio: 3 / 2 },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => applyAspectPreset(p.ratio)}
                    className="rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs text-zinc-500">X Offset</label>
                <input
                  type="number"
                  min={0}
                  max={dims.w - 1}
                  value={safeCrop.x}
                  onChange={(e) => setCrop({ ...crop, x: Math.max(0, Number(e.target.value)) })}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-500">Y Offset</label>
                <input
                  type="number"
                  min={0}
                  max={dims.h - 1}
                  value={safeCrop.y}
                  onChange={(e) => setCrop({ ...crop, y: Math.max(0, Number(e.target.value)) })}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-500">Width</label>
                <input
                  type="number"
                  min={1}
                  max={dims.w}
                  value={safeCrop.w}
                  onChange={(e) => setCrop({ ...crop, w: Math.max(1, Number(e.target.value)) })}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-500">Height</label>
                <input
                  type="number"
                  min={1}
                  max={dims.h}
                  value={safeCrop.h}
                  onChange={(e) => setCrop({ ...crop, h: Math.max(1, Number(e.target.value)) })}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setRotate((r) => (r + 90) % 360)}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium dark:border-zinc-700"
              >
                <RotateCw className="h-3.5 w-3.5" />
                Rotate 90° ({rotate}°)
              </button>
              <button
                type="button"
                onClick={() => setFlipH((f) => !f)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                  flipH ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60' : 'border-zinc-200 dark:border-zinc-700'
                }`}
              >
                <FlipHorizontal className="h-3.5 w-3.5" />
                Flip H
              </button>
              <button
                type="button"
                onClick={() => setFlipV((f) => !f)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                  flipV ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60' : 'border-zinc-200 dark:border-zinc-700'
                }`}
              >
                <FlipVertical className="h-3.5 w-3.5" />
                Flip V
              </button>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={applyTransform}
                disabled={busy}
                className="flex-1 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Apply &amp; Render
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
              {visibleResult ? (
                <img
                  src={visibleResult.url}
                  alt="Rendered result"
                  className="max-h-[360px] max-w-full rounded-lg object-contain"
                />
              ) : (
                <div
                  className="relative inline-block transition-transform"
                  style={{
                    transform: `rotate(${rotate}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`,
                  }}
                >
                  <img
                    src={previewUrl ?? ''}
                    alt="Preview"
                    className="block max-h-[360px] max-w-full rounded-lg object-contain"
                  />
                  <div
                    data-testid="crop-overlay"
                    className="pointer-events-none absolute border-2 border-indigo-500"
                    style={{
                      left: `${(safeCrop.x / Math.max(1, dims.w)) * 100}%`,
                      top: `${(safeCrop.y / Math.max(1, dims.h)) * 100}%`,
                      width: `${(safeCrop.w / Math.max(1, dims.w)) * 100}%`,
                      height: `${(safeCrop.h / Math.max(1, dims.h)) * 100}%`,
                      boxShadow: '0 0 0 9999px rgba(0,0,0,0.45)',
                    }}
                  />
                </div>
              )}
            </div>

            {visibleResult && (
              <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                <span className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                  Rendered {rotate % 180 !== 0 ? safeCrop.h : safeCrop.w}×{rotate % 180 !== 0 ? safeCrop.w : safeCrop.h} ({formatBytes(visibleResult.blob.size)})
                </span>
                <button
                  type="button"
                  onClick={() => downloadBlob(visibleResult.blob, `cropped-${file.name}`)}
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
