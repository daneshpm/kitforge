import { useMemo, useRef, useState } from 'react';
import Papa from 'papaparse';
import { Download } from 'lucide-react';
import { downloadBlob, downloadText } from '../../utils/fileUtils';

const SAMPLE = `Label,Value
Jan,42
Feb,68
Mar,54
Apr,89
May,95`;

const COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

export default function ChartGeneratorTool() {
  const [csv, setCsv] = useState(SAMPLE);
  const [title, setTitle] = useState('Monthly Activity');
  const [chartType, setChartType] = useState<'bar' | 'line' | 'donut'>('bar');
  const [exportError, setExportError] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const items = useMemo(() => {
    const res = Papa.parse<string[]>(csv.replace(/^\uFEFF/, '').trim(), { skipEmptyLines: 'greedy' });
    const parseNum = (v: string | undefined) => {
      const n = Number(String(v ?? '').replace(/[,$%\s]/g, ''));
      return Number.isFinite(n) && String(v ?? '').trim() !== '' ? n : NaN;
    };
    const rows = res.data;
    // Treat first row as a header unless its value column is numeric.
    const hasHeader = rows.length > 0 && Number.isNaN(parseNum(rows[0][1]));
    return (hasHeader ? rows.slice(1) : rows).map((r) => {
      const n = parseNum(r[1]);
      return { label: String(r[0] ?? ''), value: Number.isNaN(n) ? 0 : n };
    });
  }, [csv]);

  const maxPos = Math.max(0, ...items.map((i) => i.value));
  const minNeg = Math.min(0, ...items.map((i) => i.value));
  const span = maxPos - minNeg || 1;
  const barTop = 70;
  const barBottom = 300;
  const zeroY = barTop + ((maxPos - 0) / span) * (barBottom - barTop);
  const yFor = (v: number) => barTop + ((maxPos - v) / span) * (barBottom - barTop);
  const donutItems = items.filter((i) => i.value > 0);
  const totalVal = donutItems.reduce((a, b) => a + b.value, 0);
  const fmt = (v: number) => (Number.isInteger(v) ? String(v) : String(Number(v.toFixed(2))));
  const shortLabel = (l: string) => (l.length > 12 ? `${l.slice(0, 11)}…` : l);

  const serialize = () => {
    if (!svgRef.current) return null;
    const clone = svgRef.current.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', '960');
    clone.setAttribute('height', '540');
    return new XMLSerializer().serializeToString(clone);
  };

  const exportSvg = () => {
    const xml = serialize();
    if (!xml) return;
    downloadText(xml, 'chart.svg', 'image/svg+xml;charset=utf-8');
  };

  const exportPng = () => {
    const xml = serialize();
    if (!xml) return;
    setExportError(null);
    const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1920;
      canvas.height = 1080;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setExportError('Canvas is unavailable in this browser.');
        URL.revokeObjectURL(url);
        return;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((b) => (b ? downloadBlob(b, 'chart.png') : setExportError('PNG export failed.')), 'image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setExportError('PNG export failed.');
    };
    img.src = url;
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div>
          <label className="text-xs text-zinc-500">Chart Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>
        <div>
          <label className="text-xs text-zinc-500">Chart Type</label>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5">
            {(['bar', 'line', 'donut'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setChartType(t)}
                className={`rounded-lg border px-2 py-1.5 text-xs font-medium capitalize ${
                  chartType === t
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'border-zinc-200 dark:border-zinc-700'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs text-zinc-500">CSV Data (Label, Value)</label>
          <textarea
            value={csv}
            onChange={(e) => setCsv(e.target.value)}
            rows={8}
            className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={exportSvg}
            disabled={items.length === 0}
            className="inline-flex flex-1 items-center justify-center gap-1 disabled:opacity-40 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-medium dark:border-zinc-700"
          >
            <Download className="h-3.5 w-3.5" />
            SVG
          </button>
          <button
            type="button"
            onClick={exportPng}
            disabled={items.length === 0}
            className="inline-flex flex-1 items-center justify-center gap-1 disabled:opacity-40 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Download className="h-3.5 w-3.5" />
            PNG
          </button>
        </div>
        {exportError && <p className="text-xs text-red-600">{exportError}</p>}
      </div>

      <div className="flex items-center justify-center rounded-xl border border-zinc-200 bg-white p-4 lg:col-span-2 dark:border-zinc-800 dark:bg-zinc-900">
        <svg ref={svgRef} viewBox="0 0 640 360" className="w-full max-w-2xl">
          <rect width="640" height="360" fill="white" rx="12" />
          <text x="320" y="34" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#18181b">
            {title}
          </text>

          {items.length === 0 && (
            <text x="320" y="190" textAnchor="middle" fontSize="13" fill="#71717a">
              Add Label,Value rows to see a chart
            </text>
          )}

          {chartType === 'bar' &&
            items.map((item, idx) => {
              const slotW = 540 / Math.max(1, items.length);
              const barW = Math.min(56, slotW * 0.65);
              const x = 60 + idx * slotW + (slotW - barW) / 2;
              const y = Math.min(yFor(item.value), zeroY);
              const h = Math.abs(zeroY - yFor(item.value));
              return (
                <g key={idx}>
                  <rect x={x} y={y} width={barW} height={h} rx="6" fill={COLORS[idx % COLORS.length]} />
                  <text x={x + barW / 2} y={item.value < 0 ? y + h + 14 : y - 6} textAnchor="middle" fontSize="11" fill="#52525b">
                    {fmt(item.value)}
                  </text>
                  <text x={x + barW / 2} y="332" textAnchor="middle" fontSize="11" fill="#3f3f46">
                    {shortLabel(item.label)}
                  </text>
                </g>
              );
            })}

          {chartType === 'line' && items.length > 0 && (
            <>
              <polyline
                fill="none"
                stroke="#4f46e5"
                strokeWidth="3"
                points={items
                  .map((item, idx) => {
                    const x = items.length === 1 ? 320 : 70 + (idx * 500) / (items.length - 1);
                    const y = yFor(item.value);
                    return `${x},${y}`;
                  })
                  .join(' ')}
              />
              {items.map((item, idx) => {
                const x = items.length === 1 ? 320 : 70 + (idx * 500) / (items.length - 1);
                const y = yFor(item.value);
                return (
                  <g key={idx}>
                    <circle cx={x} cy={y} r="5" fill="#4f46e5" />
                    <text x={x} y={y - 10} textAnchor="middle" fontSize="11" fill="#52525b">
                      {fmt(item.value)}
                    </text>
                    <text x={x} y="332" textAnchor="middle" fontSize="11" fill="#3f3f46">
                      {shortLabel(item.label)}
                    </text>
                  </g>
                );
              })}
            </>
          )}

          {chartType === 'donut' && totalVal === 0 && items.length > 0 && (
            <text x="320" y="190" textAnchor="middle" fontSize="13" fill="#71717a">
              Donut needs at least one positive value
            </text>
          )}
          {chartType === 'donut' &&
            totalVal > 0 &&
            (() => {
              let offset = 0;
              const r = 90;
              const circ = 2 * Math.PI * r;
              return (
                <g>
                  {donutItems.map((item, idx) => {
                    const frac = item.value / totalVal;
                    const dash = frac * circ;
                    const el = (
                      <circle
                        key={idx}
                        cx="220"
                        cy="195"
                        r={r}
                        fill="none"
                        stroke={COLORS[idx % COLORS.length]}
                        strokeWidth="36"
                        strokeDasharray={`${dash} ${circ - dash}`}
                        strokeDashoffset={-offset}
                        transform="rotate(-90 220 195)"
                      />
                    );
                    offset += dash;
                    return el;
                  })}
                  {donutItems.map((item, idx) => (
                    <g key={`leg-${idx}`} transform={`translate(380, ${95 + idx * 26})`}>
                      <rect width="12" height="12" rx="3" fill={COLORS[idx % COLORS.length]} />
                      <text x="20" y="10" fontSize="12" fill="#27272a">
                        {shortLabel(item.label)}: {fmt(item.value)}
                      </text>
                    </g>
                  ))}
                </g>
              );
            })()}
        </svg>
      </div>
    </div>
  );
}
