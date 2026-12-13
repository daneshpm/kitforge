import { useState } from 'react';

function normalizeHex(input: string): string | null {
  const m = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(m)) return m.split('').map((c) => c + c).join('').toLowerCase();
  if (/^[0-9a-fA-F]{6}$/.test(m)) return m.toLowerCase();
  return null;
}

function luminance(clean: string): number {
  const rgb = [0, 2, 4].map((i) => {
    const v = parseInt(clean.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

export default function ContrastCheckerTool() {
  const [fg, setFg] = useState('#18181b');
  const [bg, setBg] = useState('#ffffff');

  const fgN = normalizeHex(fg);
  const bgN = normalizeHex(bg);
  const valid = fgN !== null && bgN !== null;
  const l1 = luminance(fgN ?? '000000');
  const l2 = luminance(bgN ?? 'ffffff');
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

  const checks = [
    { label: 'WCAG AA Normal Text (4.5:1)', pass: valid && ratio >= 4.5 },
    { label: 'WCAG AAA Normal Text (7.0:1)', pass: valid && ratio >= 7.0 },
    { label: 'WCAG AA Large Text (3.0:1)', pass: valid && ratio >= 3.0 },
    { label: 'WCAG AAA Large Text (4.5:1)', pass: valid && ratio >= 4.5 },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-zinc-500">Foreground (Text)</label>
            <div className="mt-1 flex items-center gap-2">
              <input type="color" value={fgN ? `#${fgN}` : '#000000'} onChange={(e) => setFg(e.target.value)} className="h-9 w-12 rounded" />
              <input
                type="text"
                value={fg}
                onChange={(e) => setFg(e.target.value)}
                className={`w-full rounded-lg border bg-zinc-50 px-2.5 py-1.5 font-mono text-xs dark:bg-zinc-800 ${fgN ? 'border-zinc-200 dark:border-zinc-700' : 'border-red-400'}`}
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-zinc-500">Background</label>
            <div className="mt-1 flex items-center gap-2">
              <input type="color" value={bgN ? `#${bgN}` : '#ffffff'} onChange={(e) => setBg(e.target.value)} className="h-9 w-12 rounded" />
              <input
                type="text"
                value={bg}
                onChange={(e) => setBg(e.target.value)}
                className={`w-full rounded-lg border bg-zinc-50 px-2.5 py-1.5 font-mono text-xs dark:bg-zinc-800 ${bgN ? 'border-zinc-200 dark:border-zinc-700' : 'border-red-400'}`}
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-zinc-50 p-4 dark:bg-zinc-800/70">
          <div className="text-xs text-zinc-500">Contrast Ratio</div>
          <div className="text-3xl font-bold">{valid ? `${(Math.floor(ratio * 100) / 100).toFixed(2)} : 1` : '—'}</div>
          {!valid && <div className="mt-1 text-xs text-red-600">Enter valid hex colors (e.g. #fff or #18181b).</div>}
        </div>

        <div className="space-y-2">
          {checks.map((c) => (
            <div key={c.label} className="flex items-center justify-between text-xs">
              <span>{c.label}</span>
              <span
                className={`rounded-md px-2 py-0.5 font-semibold ${
                  c.pass
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                }`}
              >
                {c.pass ? 'PASS' : 'FAIL'}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div
        className="flex flex-col justify-center rounded-2xl border border-zinc-200 p-8 dark:border-zinc-800"
        style={{ backgroundColor: bgN ? `#${bgN}` : '#ffffff', color: fgN ? `#${fgN}` : '#000000' }}
      >
        <div className="text-2xl font-bold">Accessible Typography Preview</div>
        <p className="mt-2 text-sm leading-relaxed">
          Good contrast ensures your interface remains legible for everyone, including users with low vision or
          viewing screens in bright environments.
        </p>
      </div>
    </div>
  );
}
