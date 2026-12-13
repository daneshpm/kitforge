import { useState } from 'react';
import { Check, Copy, Lock, RefreshCw, Unlock } from 'lucide-react';
import { copyToClipboard } from '../../utils/fileUtils';

function hslToHex(h: number, s: number, l: number): string {
  const ll = l / 100;
  const a = (s * Math.min(ll, 1 - ll)) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = ll - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * c)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function randomHex(): string {
  return hslToHex(Math.floor(Math.random() * 360), 45 + Math.floor(Math.random() * 45), 25 + Math.floor(Math.random() * 55));
}

export default function PaletteGeneratorTool() {
  const [colors, setColors] = useState([
    { hex: '#1e1b4b', locked: false },
    { hex: '#4f46e5', locked: false },
    { hex: '#06b6d4', locked: false },
    { hex: '#10b981', locked: false },
    { hex: '#f8fafc', locked: false },
  ]);
  const [copied, setCopied] = useState(false);

  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const copyOne = async (hex: string, idx: number) => {
    if (await copyToClipboard(hex)) {
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1200);
    }
  };

  const regenerate = () => {
    setColors((prev) => prev.map((c) => (c.locked ? c : { ...c, hex: randomHex() })));
  };

  const exportCss = async () => {
    const css = `:root {\n${colors.map((c, i) => `  --color-${i + 1}: ${c.hex};`).join('\n')}\n}`;
    if (await copyToClipboard(css)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={regenerate}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <RefreshCw className="h-4 w-4" />
          Generate Palette
        </button>
        <button
          type="button"
          onClick={exportCss}
          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-4 py-2 text-xs font-medium dark:border-zinc-700"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied CSS Variables' : 'Copy CSS Variables'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
        {colors.map((c, idx) => (
          <div
            key={idx}
            className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
          >
            <button
              type="button"
              onClick={() => copyOne(c.hex, idx)}
              aria-label={`Copy ${c.hex}`}
              className="block h-40 w-full"
              style={{ backgroundColor: c.hex }}
            />
            <div className="flex items-center justify-between p-3">
              <span className="font-mono text-xs font-semibold uppercase">{copiedIdx === idx ? 'Copied' : c.hex}</span>
              <button
                type="button"
                onClick={() =>
                  setColors((prev) => prev.map((item, i) => (i === idx ? { ...item, locked: !item.locked } : item)))
                }
                className="rounded p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                aria-label={c.locked ? 'Unlock color' : 'Lock color'}
              >
                {c.locked ? <Lock className="h-3.5 w-3.5 text-indigo-600" /> : <Unlock className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
