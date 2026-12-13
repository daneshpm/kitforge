import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob } from '../../utils/fileUtils';
import { canvasToBlob, loadImageFromFile } from '../../utils/imageUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

const PRESETS = [
  { id: 'yt', label: 'YouTube Thumbnail (1280×720)', w: 1280, h: 720 },
  { id: 'ig-sq', label: 'Instagram Square (1080×1080)', w: 1080, h: 1080 },
  { id: 'ig-st', label: 'Instagram Story (1080×1920)', w: 1080, h: 1920 },
  { id: 'li', label: 'LinkedIn Banner (1584×396)', w: 1584, h: 396 },
];

export default function SocialImageMakerTool() {
  const [preset, setPreset] = useState(PRESETS[0]);
  const [bgColor, setBgColor] = useState('#312e81');
  const [headline, setHeadline] = useState('Build Faster in Your Browser');
  const [subtext, setSubtext] = useState('Zero Uploads • Privacy-First Toolkit');
  const [bgImage, setBgImage] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const loadBg = async (files: File[]) => {
    if (!files[0]) return;
    try {
      const { img, url } = await loadImageFromFile(files[0]);
      URL.revokeObjectURL(url);
      setError(null);
      setBgImage(img);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load image.');
    }
  };

  useStagedFiles(loadBg);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = preset.w;
    canvas.height = preset.h;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, preset.w, preset.h);

    if (bgImage) {
      const scale = Math.max(preset.w / bgImage.naturalWidth, preset.h / bgImage.naturalHeight);
      const dw = bgImage.naturalWidth * scale;
      const dh = bgImage.naturalHeight * scale;
      ctx.drawImage(bgImage, (preset.w - dw) / 2, (preset.h - dh) / 2, dw, dh);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(0, 0, preset.w, preset.h);
    }

    const maxWidth = preset.w * 0.86;
    const wrap = (text: string): string[] => {
      const lines: string[] = [];
      for (const para of text.split('\n')) {
        let line = '';
        for (const word of para.split(/\s+/).filter(Boolean)) {
          const test = line ? `${line} ${word}` : word;
          if (line && ctx.measureText(test).width > maxWidth) {
            lines.push(line);
            line = word;
          } else line = test;
        }
        lines.push(line);
      }
      return lines.length > 1 ? lines.filter(Boolean) : lines;
    };

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let titleSize = Math.round(Math.min(preset.w * 0.055, preset.h * 0.12));
    const subSize = () => Math.round(titleSize * 0.48);
    let titleLines: string[] = [];
    let subLines: string[] = [];
    // Shrink the type until the whole block fits the canvas height.
    for (let attempt = 0; attempt < 12; attempt++) {
      ctx.font = `bold ${titleSize}px Inter, sans-serif`;
      titleLines = wrap(headline);
      ctx.font = `500 ${subSize()}px Inter, sans-serif`;
      subLines = wrap(subtext);
      const total = titleLines.length * titleSize * 1.2 + (subLines.length ? subLines.length * subSize() * 1.3 + titleSize * 0.4 : 0);
      if (total <= preset.h * 0.9 || titleSize <= 12) break;
      titleSize = Math.round(titleSize * 0.88);
    }
    const blockH =
      titleLines.length * titleSize * 1.2 +
      (subLines.length ? subLines.length * subSize() * 1.3 + titleSize * 0.4 : 0);
    let y = (preset.h - blockH) / 2;
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${titleSize}px Inter, sans-serif`;
    for (const l of titleLines) {
      ctx.fillText(l, preset.w / 2, y + titleSize * 0.6);
      y += titleSize * 1.2;
    }
    y += titleSize * 0.4;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = `500 ${subSize()}px Inter, sans-serif`;
    for (const l of subLines) {
      ctx.fillText(l, preset.w / 2, y + subSize() * 0.65);
      y += subSize() * 1.3;
    }
  }, [preset, bgColor, headline, subtext, bgImage]);

  const exportPng = async () => {
    if (!canvasRef.current) return;
    try {
      const blob = await canvasToBlob(canvasRef.current, 'image/png');
      downloadBlob(blob, `${preset.id}-${preset.w}x${preset.h}.png`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div>
          <label className="text-xs text-zinc-500">Platform Preset</label>
          <select
            value={preset.id}
            onChange={(e) => setPreset(PRESETS.find((p) => p.id === e.target.value) ?? PRESETS[0])}
            className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
          >
            {PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs text-zinc-500">Headline</label>
          <input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>

        <div>
          <label className="text-xs text-zinc-500">Subtext</label>
          <input
            type="text"
            value={subtext}
            onChange={(e) => setSubtext(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>

        <div>
          <label className="text-xs text-zinc-500">Background Color</label>
          <input
            type="color"
            value={bgColor}
            onChange={(e) => setBgColor(e.target.value)}
            className="mt-1 block h-9 w-full cursor-pointer rounded border border-zinc-200"
          />
        </div>

        <FileDropzone
          compact
          accept="image/*"
          acceptedMimeTypes={['image/*']}
          onFiles={loadBg}
          label="Optional: Drop background image"
        />
        {bgImage && (
          <button
            type="button"
            onClick={() => setBgImage(null)}
            className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Remove background image
          </button>
        )}
        {error && <p className="text-xs text-red-600">{error}</p>}

        <button
          type="button"
          onClick={exportPng}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Download className="h-4 w-4" />
          Export {preset.w}×{preset.h} PNG
        </button>
      </div>

      <div className="flex items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100/70 p-4 lg:col-span-2 dark:border-zinc-800 dark:bg-zinc-900">
        <canvas ref={canvasRef} className="max-h-[420px] max-w-full rounded-lg shadow-md" />
      </div>
    </div>
  );
}
