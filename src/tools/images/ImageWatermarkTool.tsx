import { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob } from '../../utils/fileUtils';
import { canvasToBlob, loadImageFromFile } from '../../utils/imageUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

export default function ImageWatermarkTool() {
  const { recordProcessedFile } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('© KitForge');
  const [opacity, setOpacity] = useState(0.35);
  const [fontSize, setFontSize] = useState(42);
  const [color, setColor] = useState('#ffffff');
  const [position, setPosition] = useState<'center' | 'bottom-right' | 'tile'>('bottom-right');
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFiles = (files: File[]) => {
    if (files[0]) {
      setError(null);
      setFile(files[0]);
    }
  };

  useStagedFiles(handleFiles);

  useEffect(() => {
    if (!file || !canvasRef.current) return;
    let active = true;
    loadImageFromFile(file).then(({ img, url }) => {
      if (!active || !canvasRef.current) {
        URL.revokeObjectURL(url);
        return;
      }
      const canvas = canvasRef.current;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);

      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.fillStyle = color;
      ctx.font = `bold ${fontSize}px Inter, sans-serif`;

      if (position === 'center') {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, canvas.width / 2, canvas.height / 2);
      } else if (position === 'bottom-right') {
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        ctx.fillText(text, canvas.width - 28, canvas.height - 24);
      } else {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const stepX = Math.max(180, fontSize * 6);
        const stepY = Math.max(120, fontSize * 3.5);
        for (let y = 40; y < canvas.height; y += stepY) {
          for (let x = 60; x < canvas.width; x += stepX) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(-Math.PI / 8);
            ctx.fillText(text, 0, 0);
            ctx.restore();
          }
        }
      }
      ctx.restore();
    }).catch((err) => {
      if (active) {
        setFile(null);
        setError(err instanceof Error ? err.message : 'Could not load image.');
      }
    });
    return () => {
      active = false;
    };
  }, [file, text, opacity, fontSize, color, position]);

  const exportImg = async () => {
    if (!canvasRef.current || !file) return;
    const blob = await canvasToBlob(canvasRef.current, 'image/png');
    recordProcessedFile(file, 'image-watermark');
    downloadBlob(blob, `watermarked-${file.name.replace(/\.[^.]+$/, '')}.png`);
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
            label="Drop an image to add a watermark"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <h2 className="text-sm font-semibold">Watermark Options</h2>
            <div>
              <label className="text-xs text-zinc-500">Text</label>
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>

            <div>
              <label className="flex justify-between text-xs text-zinc-500">
                <span>Opacity</span>
                <span>{Math.round(opacity * 100)}%</span>
              </label>
              <input
                type="range"
                min="0.05"
                max="1"
                step="0.05"
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="mt-1 w-full accent-indigo-600"
              />
            </div>

            <div>
              <label className="flex justify-between text-xs text-zinc-500">
                <span>Font Size</span>
                <span>{fontSize}px</span>
              </label>
              <input
                type="range"
                min="14"
                max="140"
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="mt-1 w-full accent-indigo-600"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-xs text-zinc-500">Color</label>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-8 w-12 cursor-pointer rounded border border-zinc-200"
              />
            </div>

            <div>
              <label className="text-xs text-zinc-500">Placement</label>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                {(['bottom-right', 'center', 'tile'] as const).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => setPosition(pos)}
                    className={`rounded-lg border px-2 py-1.5 text-xs font-medium capitalize ${
                      position === pos
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                        : 'border-zinc-200 dark:border-zinc-700'
                    }`}
                  >
                    {pos.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={exportImg}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                <Download className="h-4 w-4" />
                Download PNG
              </button>
              <button
                type="button"
                onClick={() => setFile(null)}
                className="rounded-xl border border-zinc-200 p-2 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100/70 p-4 lg:col-span-2 dark:border-zinc-800 dark:bg-zinc-900">
            <canvas ref={canvasRef} className="max-h-[440px] max-w-full rounded-lg object-contain shadow-xs" />
          </div>
        </div>
      )}
    </div>
  );
}
