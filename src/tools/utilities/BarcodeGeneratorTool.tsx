import { useMemo, useState } from 'react';
import JsBarcode from 'jsbarcode';
import { Download } from 'lucide-react';
import { downloadBlob, downloadText } from '../../utils/fileUtils';

const HINTS: Record<string, string> = {
  CODE128: 'Any ASCII text.',
  EAN13: '12 digits (check digit auto-added) or 13 digits with a valid check digit.',
  EAN8: '7 digits (check digit auto-added) or 8 digits with a valid check digit.',
  UPC: '11 digits (check digit auto-added) or 12 digits with a valid check digit.',
  CODE39: 'Uppercase letters, digits, and - . $ / + % space.',
  ITF14: '13 digits (check digit auto-added) or 14 digits with a valid check digit.',
};

function renderBarcode(value: string, format: string): { svg: string; error: string | null } {
  if (!value) return { svg: '', error: null };
  const doc = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  let error: string | null = null;
  try {
    JsBarcode(doc, value, {
      format,
      lineColor: '#18181b',
      background: '#ffffff',
      width: 2,
      height: 80,
      displayValue: true,
      valid: (ok: boolean) => {
        if (!ok) error = `"${value}" is not valid for ${format}. ${HINTS[format] ?? ''}`;
      },
    });
  } catch (err) {
    error = err instanceof Error && err.message ? `${err.message} ${HINTS[format] ?? ''}` : `Invalid value for ${format}. ${HINTS[format] ?? ''}`;
  }
  if (error) return { svg: '', error };
  doc.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  return { svg: new XMLSerializer().serializeToString(doc), error: null };
}

export default function BarcodeGeneratorTool() {
  const [value, setValue] = useState('KITFORGE-2026');
  const [format, setFormat] = useState('CODE128');
  const [scale, setScale] = useState(3);
  const [pngError, setPngError] = useState<string | null>(null);

  const { svg, error } = useMemo(() => renderBarcode(value, format), [value, format]);

  const exportSvg = () => {
    if (!svg) return;
    downloadText(svg, `barcode-${format.toLowerCase()}.svg`, 'image/svg+xml;charset=utf-8');
  };

  const exportPng = () => {
    if (!svg) return;
    setPngError(null);
    const root = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
    const w = parseFloat(root.getAttribute('width') ?? '') || 300;
    const h = parseFloat(root.getAttribute('height') ?? '') || 150;
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        setPngError('Canvas is unavailable in this browser.');
        return;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => {
        if (blob) downloadBlob(blob, `barcode-${format.toLowerCase()}@${scale}x.png`);
        else setPngError('Could not encode the PNG.');
      }, 'image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setPngError('Could not render the barcode to PNG.');
    };
    img.src = url;
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-zinc-200 bg-white p-5 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="sm:col-span-2">
          <label className="text-xs text-zinc-500">Barcode Value</label>
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>
        <div>
          <label className="text-xs text-zinc-500">Format</label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          >
            <option value="CODE128">CODE128 (Alphanumeric)</option>
            <option value="EAN13">EAN-13 (12-13 digits)</option>
            <option value="EAN8">EAN-8 (7-8 digits)</option>
            <option value="UPC">UPC-A (11-12 digits)</option>
            <option value="CODE39">CODE39</option>
            <option value="ITF14">ITF-14 (13-14 digits)</option>
          </select>
        </div>
      </div>

      <p className="text-xs text-zinc-500">{HINTS[format]}</p>
      {error && <p className="text-xs text-red-600">{error}</p>}

      <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
        {svg ? (
          <div className="max-w-full overflow-x-auto rounded bg-white p-2" dangerouslySetInnerHTML={{ __html: svg }} />
        ) : (
          <div className="py-8 text-xs text-zinc-400">{error ? 'Fix the value to see the barcode' : 'Enter a value to generate a barcode'}</div>
        )}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={exportSvg}
            disabled={!svg}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Download SVG
          </button>
          <button
            type="button"
            onClick={exportPng}
            disabled={!svg}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Download PNG
          </button>
          <label className="flex items-center gap-1.5 text-xs text-zinc-500">
            Scale
            <select
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
            >
              {[1, 2, 3, 4, 6, 8].map((n) => (
                <option key={n} value={n}>
                  {n}x
                </option>
              ))}
            </select>
          </label>
        </div>
        {pngError && <p className="text-xs text-red-600">{pngError}</p>}
      </div>
    </div>
  );
}
