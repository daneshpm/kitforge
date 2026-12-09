import { useState } from 'react';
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
  const [result, setResult] = useState<{ blob: Blob; url: string } | null>(null);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const { img, url } = await loadImageFromFile(f);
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

  const applyTransform = async () => {
    if (!file) return;
    const { img, url } = await loadImageFromFile(file);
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
    setResult({ blob, url: URL.createObjectURL(blob) });
  };

  const reset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (result?.url) URL.revokeObjectURL(result.url);
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropzone
          accept="image/*"
          acceptedMimeTypes={['image/*']}
          acceptedExtensions={['.png', '.jpg', '.jpeg', '.webp']}
          onFiles={handleFiles}
          label="Drop an image to crop, rotate, or flip"
        />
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
                  value={crop.x}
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
                  value={crop.y}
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
                  value={crop.w}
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
                  value={crop.h}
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
            <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100/60 p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <img
                src={result ? result.url : previewUrl ?? ''}
                alt="Preview"
                style={
                  result
                    ? undefined
                    : {
                        transform: `rotate(${rotate}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`,
                      }
                }
                className="max-h-[360px] max-w-full rounded-lg object-contain transition-transform"
              />
            </div>

            {result && (
              <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                <span className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                  Rendered ({formatBytes(result.blob.size)})
                </span>
                <button
                  type="button"
                  onClick={() => downloadBlob(result.blob, `cropped-${file.name}`)}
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
