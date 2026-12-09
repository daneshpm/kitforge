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
  const svgRef = useRef<SVGSVGElement>(null);

  const items = useMemo(() => {
    const res = Papa.parse<string[]>(csv.trim(), { skipEmptyLines: true });
    return res.data.slice(1).map((r) => ({
      label: r[0] ?? '',
      value: Math.max(0, Number(r[1]) || 0),
    }));
  }, [csv]);

  const maxVal = Math.max(1, ...items.map((i) => i.value));
  const totalVal = Math.max(1, items.reduce((a, b) => a + b.value, 0));

  const exportSvg = () => {
    if (!svgRef.current) return;
    const xml = new XMLSerializer().serializeToString(svgRef.current);
    downloadText(xml, 'chart.svg', 'image/svg+xml');
  };

  const exportPng = () => {
    if (!svgRef.current) return;
    const xml = new XMLSerializer().serializeToString(svgRef.current);
    const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml' }));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 960;
      canvas.height = 540;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((b) => b && downloadBlob(b, 'chart.png'), 'image/png');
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
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-medium dark:border-zinc-700"
          >
            <Download className="h-3.5 w-3.5" />
            SVG
          </button>
          <button
            type="button"
            onClick={exportPng}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Download className="h-3.5 w-3.5" />
            PNG
          </button>
        </div>
      </div>

      <div className="flex items-center justify-center rounded-xl border border-zinc-200 bg-white p-4 lg:col-span-2 dark:border-zinc-800 dark:bg-zinc-900">
        <svg ref={svgRef} viewBox="0 0 640 360" className="w-full max-w-2xl">
          <rect width="640" height="360" fill="white" rx="12" />
          <text x="320" y="34" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#18181b">
            {title}
          </text>

          {chartType === 'bar' &&
            items.map((item, idx) => {
              const slotW = 540 / Math.max(1, items.length);
              const barW = Math.min(56, slotW * 0.65);
              const x = 60 + idx * slotW + (slotW - barW) / 2;
              const h = (item.value / maxVal) * 230;
              const y = 300 - h;
              return (
                <g key={idx}>
                  <rect x={x} y={y} width={barW} height={h} rx="6" fill={COLORS[idx % COLORS.length]} />
                  <text x={x + barW / 2} y={y - 6} textAnchor="middle" fontSize="11" fill="#52525b">
                    {item.value}
                  </text>
                  <text x={x + barW / 2} y="322" textAnchor="middle" fontSize="11" fill="#3f3f46">
                    {item.label}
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
                    const x = 70 + (idx * 500) / Math.max(1, items.length - 1);
                    const y = 300 - (item.value / maxVal) * 220;
                    return `${x},${y}`;
                  })
                  .join(' ')}
              />
              {items.map((item, idx) => {
                const x = 70 + (idx * 500) / Math.max(1, items.length - 1);
                const y = 300 - (item.value / maxVal) * 220;
                return (
                  <g key={idx}>
                    <circle cx={x} cy={y} r="5" fill="#4f46e5" />
                    <text x={x} y={y - 10} textAnchor="middle" fontSize="11" fill="#52525b">
                      {item.value}
                    </text>
                    <text x={x} y="324" textAnchor="middle" fontSize="11" fill="#3f3f46">
                      {item.label}
                    </text>
                  </g>
                );
              })}
            </>
          )}

          {chartType === 'donut' &&
            (() => {
              let offset = 0;
              const r = 90;
              const circ = 2 * Math.PI * r;
              return (
                <g>
                  {items.map((item, idx) => {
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
                  {items.map((item, idx) => (
                    <g key={`leg-${idx}`} transform={`translate(380, ${95 + idx * 26})`}>
                      <rect width="12" height="12" rx="3" fill={COLORS[idx % COLORS.length]} />
                      <text x="20" y="10" fontSize="12" fill="#27272a">
                        {item.label}: {item.value}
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
