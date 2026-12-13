import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyToClipboard } from '../../utils/fileUtils';

export default function GradientGeneratorTool() {
  const [type, setType] = useState<'linear' | 'radial' | 'conic'>('linear');
  const [angle, setAngle] = useState(135);
  const [color1, setColor1] = useState('#4f46e5');
  const [color2, setColor2] = useState('#06b6d4');
  const [copied, setCopied] = useState(false);

  const cssValue =
    type === 'linear'
      ? `linear-gradient(${angle}deg, ${color1}, ${color2})`
      : type === 'radial'
      ? `radial-gradient(circle, ${color1}, ${color2})`
      : `conic-gradient(from ${angle}deg, ${color1}, ${color2}, ${color1})`;

  const fullCss = `background: ${cssValue};`;

  const handleCopy = async () => {
    if (await copyToClipboard(fullCss)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div>
          <label className="text-xs text-zinc-500">Type</label>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5">
            {(['linear', 'radial', 'conic'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`rounded-lg border px-2 py-1.5 text-xs font-medium capitalize ${
                  type === t
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'border-zinc-200 dark:border-zinc-700'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {type !== 'radial' && (
          <div>
            <label className="flex justify-between text-xs text-zinc-500">
              <span>Angle</span>
              <span>{angle}°</span>
            </label>
            <input
              type="range"
              min="0"
              max="360"
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              className="mt-1 w-full accent-indigo-600"
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-zinc-500">Start Color</label>
            <input
              type="color"
              value={color1}
              onChange={(e) => setColor1(e.target.value)}
              className="mt-1 h-10 w-full cursor-pointer rounded border border-zinc-200"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500">End Color</label>
            <input
              type="color"
              value={color2}
              onChange={(e) => setColor2(e.target.value)}
              className="mt-1 h-10 w-full cursor-pointer rounded border border-zinc-200"
            />
          </div>
        </div>

        <div className="rounded-lg bg-zinc-50 p-3 font-mono text-xs break-all dark:bg-zinc-800">{fullCss}</div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Copied CSS' : 'Copy CSS'}
        </button>
      </div>

      <div
        className="min-h-[300px] rounded-2xl border border-zinc-200 shadow-inner lg:col-span-2 dark:border-zinc-800"
        style={{ background: cssValue }}
      />
    </div>
  );
}
