import { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob } from '../../utils/fileUtils';
import { canvasToBlob, loadImageFromFile } from '../../utils/imageUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

export default function PhotoEditorTool() {
  const { recordProcessedFile } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [grayscale, setGrayscale] = useState(0);
  const [sepia, setSepia] = useState(0);
  const [blur, setBlur] = useState(0);
  const [bgColor, setBgColor] = useState('#ffffff');
  const [useBg, setUseBg] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const urlRef = useRef<string | null>(null);
  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    []
  );

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const url = URL.createObjectURL(f);
    urlRef.current = url;
    setError(null);
    setFile(f);
    setPreviewUrl(url);
  };

  useStagedFiles(handleFiles);

  const filterCss = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) grayscale(${grayscale}%) sepia(${sepia}%) blur(${blur}px)`;

  const resetFilters = () => {
    setBrightness(100);
    setContrast(100);
    setSaturate(100);
    setGrayscale(0);
    setSepia(0);
    setBlur(0);
    setUseBg(false);
  };

  const exportImage = async () => {
    if (!file) return;
    try {
    const { img, url } = await loadImageFromFile(file);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d')!;
    if (useBg) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.filter = filterCss;
    ctx.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);

    const blob = await canvasToBlob(canvas, 'image/png');
    recordProcessedFile(file, 'photo-editor');
    downloadBlob(blob, `edited-${file.name.replace(/\.[^.]+$/, '')}.png`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    }
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropzone
          accept="image/*"
          acceptedMimeTypes={['image/*']}
          acceptedExtensions={['.png', '.jpg', '.jpeg', '.webp']}
          onFiles={handleFiles}
          label="Drop an image to edit colors, filters & background"
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-3.5 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Adjustments</h2>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Reset filters
              </button>
            </div>

            {[
              { label: 'Brightness', val: brightness, set: setBrightness, min: 0, max: 200, unit: '%' },
              { label: 'Contrast', val: contrast, set: setContrast, min: 0, max: 200, unit: '%' },
              { label: 'Saturation', val: saturate, set: setSaturate, min: 0, max: 200, unit: '%' },
              { label: 'Grayscale', val: grayscale, set: setGrayscale, min: 0, max: 100, unit: '%' },
              { label: 'Sepia', val: sepia, set: setSepia, min: 0, max: 100, unit: '%' },
              { label: 'Blur', val: blur, set: setBlur, min: 0, max: 20, unit: 'px' },
            ].map((ctrl) => (
              <div key={ctrl.label}>
                <label className="flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
                  <span>{ctrl.label}</span>
                  <span>
                    {ctrl.val}
                    {ctrl.unit}
                  </span>
                </label>
                <input
                  type="range"
                  min={ctrl.min}
                  max={ctrl.max}
                  value={ctrl.val}
                  onChange={(e) => ctrl.set(Number(e.target.value))}
                  className="mt-1 w-full accent-indigo-600"
                />
              </div>
            ))}

            <div className="border-t border-zinc-200 pt-3 dark:border-zinc-800">
              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={useBg}
                  onChange={(e) => setUseBg(e.target.checked)}
                  className="rounded accent-indigo-600"
                />
                Fill transparent background
              </label>
              {useBg && (
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="h-8 w-10 cursor-pointer rounded border border-zinc-200"
                  />
                  <span className="font-mono text-xs text-zinc-500">{bgColor}</span>
                </div>
              )}
            </div>

            {error && <p className="text-xs text-red-600">{error}</p>}
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={exportImage}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                <Download className="h-4 w-4" />
                Export PNG
              </button>
              <button
                type="button"
                onClick={() => {
                  if (previewUrl) URL.revokeObjectURL(previewUrl);
                  urlRef.current = null;
                  setFile(null);
                  setPreviewUrl(null);
                }}
                className="rounded-xl border border-zinc-200 p-2 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex min-h-[360px] items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100/70 p-4 lg:col-span-2 dark:border-zinc-800 dark:bg-zinc-900">
            <div style={useBg ? { backgroundColor: bgColor } : undefined} className="rounded-lg p-1">
              <img
                src={previewUrl ?? ''}
                alt="Edited preview"
                style={{ filter: filterCss }}
                className="max-h-[420px] max-w-full rounded object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
