import { useState } from 'react';
import { Download } from 'lucide-react';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, readFileAsText } from '../../utils/fileUtils';
import { canvasToBlob } from '../../utils/imageUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <rect width="240" height="240" rx="36" fill="#4f46e5"/>
  <circle cx="120" cy="120" r="64" fill="#ffffff" fill-opacity="0.9"/>
  <path d="M96 120l18 18 34-36" stroke="#4f46e5" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
</svg>`;

function parseSvgSize(svg: string): { w: number; h: number } | null {
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
  const root = doc.documentElement;
  if (!root || root.nodeName.toLowerCase() !== 'svg' || doc.getElementsByTagName('parsererror').length > 0) {
    return null;
  }
  const num = (v: string | null) => {
    const n = v && !v.trim().endsWith('%') ? parseFloat(v) : NaN;
    return Number.isFinite(n) && n > 0 ? n : null;
  };
  let w = num(root.getAttribute('width'));
  let h = num(root.getAttribute('height'));
  const vb = root.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number);
  if (vb && vb.length === 4 && vb[2] > 0 && vb[3] > 0) {
    if (!w && !h) {
      w = vb[2];
      h = vb[3];
    } else if (!w) w = (h! * vb[2]) / vb[3];
    else if (!h) h = (w * vb[3]) / vb[2];
  }
  return { w: w ?? 512, h: h ?? 512 };
}

export default function SvgConverterTool() {
  const [svgCode, setSvgCode] = useState(SAMPLE_SVG);
  const [scale, setScale] = useState(2);
  const [format, setFormat] = useState<'image/png' | 'image/webp' | 'image/jpeg'>('image/png');
  const [error, setError] = useState<string | null>(null);

  const loadSvgFile = async (files: File[]) => {
    if (!files[0]) return;
    try {
      setError(null);
      setSvgCode(await readFileAsText(files[0]));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read file.');
    }
  };

  useStagedFiles(loadSvgFile);

  const exportRaster = async () => {
    setError(null);
    const size = parseSvgSize(svgCode);
    if (!size) {
      setError('Invalid SVG markup. Make sure it is well-formed XML with an <svg> root element.');
      return;
    }
    try {
      const svgBlob = new Blob([svgCode], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error('Invalid SVG markup.'));
        };
        img.src = url;
      });
      const w = Math.min(16384, Math.max(1, Math.round(size.w * scale)));
      const h = Math.min(16384, Math.max(1, Math.round(size.h * scale)));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d')!;
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);

      const blob = await canvasToBlob(canvas, format, 0.95);
      const ext = format.split('/')[1];
      downloadBlob(blob, `vector-${w}x${h}.${ext}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to convert SVG.');
    }
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        compact
        accept=".svg,image/svg+xml"
        acceptedExtensions={['.svg']}
        acceptedMimeTypes={['image/svg+xml']}
        onFiles={loadSvgFile}
        label="Drop an .svg file or edit SVG code below"
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">SVG Markup</label>
          <textarea
            value={svgCode}
            onChange={(e) => setSvgCode(e.target.value)}
            rows={12}
            className="w-full rounded-xl border border-zinc-200 bg-white p-3 font-mono text-xs outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>

        <div className="space-y-4">
          <div className="flex h-64 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100/70 p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <img
              src={`data:image/svg+xml;utf8,${encodeURIComponent(svgCode)}`}
              alt="SVG preview"
              className="max-h-56 max-w-full object-contain"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as typeof format)}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
            >
              <option value="image/png">PNG</option>
              <option value="image/webp">WebP</option>
              <option value="image/jpeg">JPEG</option>
            </select>

            <select
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
            >
              <option value={1}>1× Scale</option>
              <option value={2}>2× Scale</option>
              <option value={3}>3× Scale</option>
              <option value={4}>4× Scale</option>
            </select>

            <button
              type="button"
              onClick={exportRaster}
              className="ml-auto inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <Download className="h-4 w-4" />
              Export Raster
            </button>
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}
