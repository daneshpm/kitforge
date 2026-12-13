import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyToClipboard } from '../../utils/fileUtils';

export default function CssGeneratorTool() {
  const [x, setX] = useState(0);
  const [y, setY] = useState(12);
  const [blur, setBlur] = useState(28);
  const [spread, setSpread] = useState(-4);
  const [radius, setRadius] = useState(16);
  const [baseFont, setBaseFont] = useState(16);
  const [scaleRatio, setScaleRatio] = useState(1.25);
  const [copied, setCopied] = useState(false);

  const boxShadow = `${x}px ${y}px ${blur}px ${spread}px rgba(15, 23, 42, 0.18)`;
  const cssCode = `border-radius: ${radius}px;\nbox-shadow: ${boxShadow};`;

  const handleCopy = async () => {
    if (await copyToClipboard(cssCode)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-3.5 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <h2 className="text-sm font-semibold">Box Shadow &amp; Border Radius</h2>
          {[
            ['Offset X', x, setX, -40, 40],
            ['Offset Y', y, setY, -40, 40],
            ['Blur', blur, setBlur, 0, 80],
            ['Spread', spread, setSpread, -20, 40],
            ['Border Radius', radius, setRadius, 0, 64],
          ].map(([label, val, setter, min, max]) => (
            <div key={String(label)}>
              <label className="flex justify-between text-xs text-zinc-500">
                <span>{label as string}</span>
                <span>{val as number}px</span>
              </label>
              <input
                type="range"
                min={min as number}
                max={max as number}
                value={val as number}
                onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                className="mt-1 w-full accent-indigo-600"
              />
            </div>
          ))}
          <pre className="rounded-lg bg-zinc-50 p-3 font-mono text-xs dark:bg-zinc-800">{cssCode}</pre>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied CSS' : 'Copy CSS'}
          </button>
        </div>

        <div className="flex items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100/70 p-10 dark:border-zinc-800 dark:bg-zinc-900">
          <div
            className="flex h-44 w-64 items-center justify-center bg-white text-sm font-semibold text-zinc-800"
            style={{ borderRadius: `${radius}px`, boxShadow }}
          >
            Preview Card
          </div>
        </div>
      </div>

      {/* Typography Scale */}
      <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">Typography Scale Generator</h2>
          <div className="flex items-center gap-3 text-xs">
            <label>
              Base (px):
              <input
                type="number"
                min={12}
                max={24}
                value={baseFont}
                onChange={(e) => setBaseFont(Number(e.target.value) || 0)}
                className="ml-1.5 w-16 rounded border border-zinc-200 bg-zinc-50 px-2 py-1 dark:border-zinc-700 dark:bg-zinc-800"
              />
            </label>
            <select
              value={scaleRatio}
              onChange={(e) => setScaleRatio(Number(e.target.value))}
              className="rounded border border-zinc-200 bg-zinc-50 px-2 py-1 dark:border-zinc-700 dark:bg-zinc-800"
            >
              <option value={1.125}>1.125 Major Second</option>
              <option value={1.2}>1.200 Minor Third</option>
              <option value={1.25}>1.250 Major Third</option>
              <option value={1.333}>1.333 Perfect Fourth</option>
              <option value={1.414}>1.414 Augmented Fourth</option>
            </select>
          </div>
        </div>
        <div className="space-y-2">
          {[4, 3, 2, 1, 0, -1].map((step) => {
            const px = Math.round(Math.min(24, Math.max(8, baseFont)) * Math.pow(scaleRatio, step));
            return (
              <div key={step} className="flex items-baseline gap-4 border-b border-zinc-100 pb-1.5 dark:border-zinc-800">
                <span className="w-16 shrink-0 font-mono text-xs text-zinc-400">{px}px</span>
                <span style={{ fontSize: `${px}px` }} className="truncate font-semibold">
                  The quick brown fox
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
