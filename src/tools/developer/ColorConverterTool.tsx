import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useCopy } from './useCopy';
import { parseColor, rgbToCmyk, rgbToHsl, toHex, type RGB } from './colorHelpers';

export default function ColorConverterTool() {
  const [text, setText] = useState('#4f46e5');
  const [rgb, setRgb] = useState<RGB>({ r: 79, g: 70, b: 229 });
  const [invalid, setInvalid] = useState(false);
  const { copied, failed, copy } = useCopy();
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);

  const update = (value: string) => {
    setText(value);
    const parsed = parseColor(value);
    setInvalid(!parsed);
    if (parsed) setRgb(parsed);
  };

  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);
  const hex = toHex(rgb);

  const formats = [
    { label: 'HEX', value: hex.toUpperCase() },
    { label: 'RGB', value: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` },
    { label: 'HSL', value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
    { label: 'CMYK', value: `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)` },
  ];

  const handleCopy = async (label: string, val: string) => {
    if (await copy(val)) setCopiedLabel(label);
    else setCopiedLabel(`!${label}`);
  };
  const activeLabel = copied || failed ? copiedLabel : null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div
          className="h-32 w-full rounded-xl border border-zinc-200 shadow-inner dark:border-zinc-700"
          style={{ backgroundColor: hex }}
        />
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={hex}
            onChange={(e) => update(e.target.value)}
            className="h-10 w-14 cursor-pointer rounded border border-zinc-200"
          />
          <input
            type="text"
            value={text}
            onChange={(e) => update(e.target.value)}
            placeholder="#4f46e5, rgb(79, 70, 229) or hsl(243, 75%, 59%)"
            aria-invalid={invalid}
            className="flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>
        {invalid && <p className="text-xs text-red-600">Not a valid HEX, rgb() or hsl() colour; showing the last valid one.</p>}
      </div>

      <div className="space-y-3 lg:col-span-2">
        {formats.map((f) => (
          <div
            key={f.label}
            className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/70"
          >
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">{f.label}</div>
              <div className="mt-0.5 font-mono text-sm font-medium">{f.value}</div>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(f.label, f.value)}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
            >
              {activeLabel === f.label ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              {activeLabel === f.label ? 'Copied' : activeLabel === `!${f.label}` ? 'Copy failed' : 'Copy'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
