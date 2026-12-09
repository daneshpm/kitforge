import { useEffect, useRef, useState } from 'react';
import JsBarcode from 'jsbarcode';
import { Download } from 'lucide-react';
import { downloadText } from '../../utils/fileUtils';

export default function BarcodeGeneratorTool() {
  const [value, setValue] = useState('KITFORGE-2026');
  const [format, setFormat] = useState('CODE128');
  const [error, setError] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;
    setError(null);
    try {
      JsBarcode(svgRef.current, value || ' ', {
        format,
        lineColor: '#18181b',
        background: '#ffffff',
        width: 2,
        height: 80,
        displayValue: true,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid value for selected barcode format.');
    }
  }, [value, format]);

  const exportSvg = () => {
    if (!svgRef.current) return;
    const xml = new XMLSerializer().serializeToString(svgRef.current);
    downloadText(xml, `barcode-${format.toLowerCase()}.svg`, 'image/svg+xml');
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
            <option value="UPC">UPC (11-12 digits)</option>
            <option value="CODE39">CODE39</option>
          </select>
        </div>
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <svg ref={svgRef} className="max-w-full rounded bg-white p-2" />
        <button
          type="button"
          onClick={exportSvg}
          disabled={Boolean(error)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          Download SVG
        </button>
      </div>
    </div>
  );
}
