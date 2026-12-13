import { useState } from 'react';
import { Check, Copy, Pipette } from 'lucide-react';
import { copyToClipboard } from '../../utils/fileUtils';

function hslToHex(h: number, s: number, l: number): string {
  l /= 100;
  const a = (s * Math.min(l, 1 - l)) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function hexToHsl(hex: string): [number, number, number] {
  const c = hex.replace('#', '');
  const r = parseInt(c.slice(0, 2), 16) / 255;
  const g = parseInt(c.slice(2, 4), 16) / 255;
  const b = parseInt(c.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function normalizeHex(input: string): string | null {
  const m = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(m)) return `#${m.split('').map((c) => c + c).join('')}`.toLowerCase();
  if (/^[0-9a-fA-F]{6}$/.test(m)) return `#${m}`.toLowerCase();
  return null;
}

export default function ColorPickerTool() {
  const [hex, setHexRaw] = useState('#4f46e5');
  const [hexText, setHexText] = useState('#4f46e5');
  const setHex = (v: string) => {
    setHexRaw(v);
    setHexText(v);
  };
  const [copied, setCopied] = useState<string | null>(null);

  const [h, s, l] = hexToHsl(hex)
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const rgbStr = `rgb(${rgb.join(', ')})`;
  const hslStr = `hsl(${h}, ${s}%, ${l}%)`;;

  const harmonies = [
    { name: 'Base', color: hex },
    { name: 'Complementary', color: hslToHex((h + 180) % 360, s, l) },
    { name: 'Analogous -30°', color: hslToHex((h + 330) % 360, s, l) },
    { name: 'Analogous +30°', color: hslToHex((h + 30) % 360, s, l) },
    { name: 'Triadic +120°', color: hslToHex((h + 120) % 360, s, l) },
    { name: 'Triadic +240°', color: hslToHex((h + 240) % 360, s, l) },
  ];

  const pickScreen = async () => {
    if ('EyeDropper' in window) {
      try {
        // @ts-expect-error EyeDropper API is experimental in TS lib
        const dropper = new window.EyeDropper();
        const res = await dropper.open();
        setHex(res.sRGBHex);
      } catch {
        // user cancelled
      }
    }
  };

  const handleCopy = async (val: string) => {
    await copyToClipboard(val);
    setCopied(val);
    setTimeout(() => setCopied(null), 1200);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
        <input
          type="color"
          value={hex}
          onChange={(e) => setHex(e.target.value)}
          className="h-16 w-24 cursor-pointer rounded-xl border border-zinc-200"
        />
        <div className="space-y-1">
          <input
            type="text"
            value={hexText}
            maxLength={7}
            aria-label="Hex color"
            onChange={(e) => {
              setHexText(e.target.value);
              const n = normalizeHex(e.target.value);
              if (n) setHexRaw(n);
            }}
            onBlur={() => setHexText(hex)}
            className={`w-32 rounded-lg border bg-zinc-50 px-2 py-1 font-mono text-xl font-bold uppercase dark:bg-zinc-800 ${
              normalizeHex(hexText) ? 'border-zinc-200 dark:border-zinc-700' : 'border-red-400'
            }`}
          />
          <div className="flex flex-wrap gap-1.5 font-mono text-xs text-zinc-500">
            {[hex.toUpperCase(), rgbStr, hslStr].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => handleCopy(v)}
                className="rounded border border-zinc-200 px-1.5 py-0.5 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                title="Copy"
              >
                {copied === v ? 'Copied' : v}
              </button>
            ))}
          </div>
        </div>
        {'EyeDropper' in window && (
          <button
            type="button"
            onClick={pickScreen}
            className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 py-2 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            <Pipette className="h-4 w-4" />
            Eyedropper
          </button>
        )}
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold">Color Harmonies</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {harmonies.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => handleCopy(item.color)}
              className="group overflow-hidden rounded-xl border border-zinc-200 bg-white text-left transition-all hover:shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="h-20 w-full" style={{ backgroundColor: item.color }} />
              <div className="p-2.5">
                <div className="text-[11px] text-zinc-500">{item.name}</div>
                <div className="mt-0.5 flex items-center justify-between font-mono text-xs font-semibold uppercase">
                  <span>{item.color}</span>
                  {copied === item.color ? (
                    <Check className="h-3 w-3 text-emerald-500" />
                  ) : (
                    <Copy className="h-3 w-3 opacity-30 group-hover:opacity-100" />
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
