import { useMemo, useState } from 'react';
import { NumField, SelectField, Stat, cardCls, fmt } from '../utilkit/kit';

export type DesignCalcMode = 'px-rem' | 'viewport' | 'grid8' | 'golden' | 'typescale' | 'dpi';

export const PHI = (1 + Math.sqrt(5)) / 2;
export const SCALES: Record<string, number> = {
  'Minor second (1.067)': 1.067,
  'Major second (1.125)': 1.125,
  'Minor third (1.2)': 1.2,
  'Major third (1.25)': 1.25,
  'Perfect fourth (1.333)': 1.333,
  'Augmented fourth (1.414)': 1.414,
  'Perfect fifth (1.5)': 1.5,
  'Golden ratio (1.618)': 1.618,
};
export const TYPE_STEPS = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl'];

function PxRem() {
  const [base, setBase] = useState(16);
  const [px, setPx] = useState(24);
  const rows = [8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 40, 48, 64, 96];
  return (
    <div className="space-y-4">
      <div className={`${cardCls} grid gap-3 sm:grid-cols-3`}>
        <NumField label="Root font size (px)" value={base} onChange={setBase} min={1} />
        <NumField label="Pixels" value={px} onChange={setPx} />
        <NumField label="rem / em" value={Number.isFinite(px / base) ? +(px / base).toFixed(5) : NaN} onChange={(n) => setPx(+(n * base).toFixed(4))} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="px" value={`${fmt(px, 4)}px`} />
        <Stat label="rem" value={`${fmt(px / base, 5)}rem`} />
        <Stat label="em" value={`${fmt(px / base, 5)}em`} />
      </div>
      <div className={`${cardCls} overflow-auto`}>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-zinc-500"><th>px</th><th>rem</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r}><td>{r}px</td><td>{fmt(r / base, 4)}rem</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

function Viewport() {
  const [vw, setVw] = useState(1440);
  const [vh, setVh] = useState(900);
  const [px, setPx] = useState(100);
  const [unit, setUnit] = useState<'vw' | 'vh' | 'vmin' | 'vmax'>('vw');
  const ref = unit === 'vw' ? vw : unit === 'vh' ? vh : unit === 'vmin' ? Math.min(vw, vh) : Math.max(vw, vh);
  const units = (px / ref) * 100;
  return (
    <div className="space-y-4">
      <div className={`${cardCls} grid gap-3 sm:grid-cols-4`}>
        <NumField label="Viewport width (px)" value={vw} onChange={setVw} min={1} />
        <NumField label="Viewport height (px)" value={vh} onChange={setVh} min={1} />
        <NumField label="Size (px)" value={px} onChange={setPx} />
        <SelectField label="Unit" value={unit} onChange={setUnit} options={['vw', 'vh', 'vmin', 'vmax']} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label={`${px}px in ${unit}`} value={`${fmt(units, 4)}${unit}`} />
        <Stat label="1vw" value={`${fmt(vw / 100, 3)}px`} />
        <Stat label="1vh" value={`${fmt(vh / 100, 3)}px`} />
        <Stat label="1vmin / 1vmax" value={`${fmt(Math.min(vw, vh) / 100, 2)} / ${fmt(Math.max(vw, vh) / 100, 2)}px`} />
      </div>
    </div>
  );
}

function Grid8() {
  const [val, setVal] = useState(53);
  const [grid, setGrid] = useState(8);
  const g = grid > 0 ? grid : 8;
  const near = Math.round(val / g) * g;
  return (
    <div className="space-y-4">
      <div className={`${cardCls} grid gap-3 sm:grid-cols-2`}>
        <NumField label="Value (px)" value={val} onChange={setVal} />
        <NumField label="Grid unit (px)" value={grid} onChange={setGrid} min={1} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Nearest" value={`${near}px`} />
        <Stat label="Round down" value={`${Math.floor(val / g) * g}px`} />
        <Stat label="Round up" value={`${Math.ceil(val / g) * g}px`} />
        <Stat label="Multiples" value={fmt(val / g, 3)} />
      </div>
      <div className={`${cardCls} text-sm`}>Scale: {[1, 2, 3, 4, 5, 6, 8, 10, 12, 16].map((m) => `${m * g}`).join(', ')} px</div>
    </div>
  );
}

function Golden() {
  const [a, setA] = useState(100);
  return (
    <div className="space-y-4">
      <div className={`${cardCls} max-w-sm`}><NumField label="Known length" value={a} onChange={setA} /></div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="Larger part (value x phi)" value={fmt(a * PHI, 4)} />
        <Stat label="Smaller part (value / phi)" value={fmt(a / PHI, 4)} />
        <Stat label="Whole when value is larger part" value={fmt(a + a / PHI, 4)} />
        <Stat label="Whole when value is smaller part" value={fmt(a + a * PHI, 4)} />
        <Stat label="Phi" value="1.6180339887" />
      </div>
      <div className="flex h-32 overflow-hidden rounded-xl border border-zinc-300 dark:border-zinc-700" aria-label="Golden split">
        <div className="flex items-center justify-center bg-indigo-500 text-sm text-white" style={{ flex: PHI }}>{fmt(a * PHI, 1)}</div>
        <div className="flex items-center justify-center bg-pink-500 text-sm text-white" style={{ flex: 1 }}>{fmt(a, 1)}</div>
      </div>
    </div>
  );
}

function TypeScale() {
  const [base, setBase] = useState(16);
  const [name, setName] = useState('Major third (1.25)');
  const ratio = SCALES[name];
  const rows = useMemo(() => TYPE_STEPS.map((s, i) => ({ s, px: base * ratio ** (i - 2) })), [base, ratio]);
  const css = rows.map((r) => `--text-${r.s}: ${+(r.px / 16).toFixed(3)}rem; /* ${fmt(r.px, 1)}px */`).join('\n');
  return (
    <div className="space-y-4">
      <div className={`${cardCls} grid gap-3 sm:grid-cols-2`}>
        <NumField label="Base size (px)" value={base} onChange={setBase} min={1} />
        <SelectField label="Scale" value={name} onChange={setName} options={Object.keys(SCALES)} />
      </div>
      <div className={`${cardCls} space-y-2`}>
        {[...rows].reverse().map((r) => (
          <div key={r.s} className="flex items-baseline gap-4 border-b border-zinc-100 pb-1 dark:border-zinc-800">
            <span className="w-20 shrink-0 font-mono text-xs text-zinc-500">{r.s} / {fmt(r.px, 1)}px</span>
            <span style={{ fontSize: Math.min(r.px, 80) }} className="truncate">The quick brown fox</span>
          </div>
        ))}
      </div>
      <pre className={`${cardCls} overflow-auto font-mono text-xs`} data-testid="code-out">{css}</pre>
    </div>
  );
}

const PRINT: Record<string, [number, number]> = {
  'A4 (210x297 mm)': [210, 297],
  'A5 (148x210 mm)': [148, 210],
  'A3 (297x420 mm)': [297, 420],
  'US Letter (8.5x11 in)': [215.9, 279.4],
  'Business card (3.5x2 in)': [88.9, 50.8],
  'Photo 4x6 in': [101.6, 152.4],
  'Photo 5x7 in': [127, 177.8],
  Custom: [0, 0],
};
function Dpi() {
  const [w, setW] = useState(3000);
  const [h, setH] = useState(2000);
  const [dpi, setDpi] = useState(300);
  const [paper, setPaper] = useState('A4 (210x297 mm)');
  const [cw, setCw] = useState(10);
  const [ch, setCh] = useState(8);
  const inW = w / dpi;
  const inH = h / dpi;
  const [pw, ph] = paper === 'Custom' ? [cw * 25.4, ch * 25.4] : PRINT[paper];
  const needW = (pw / 25.4) * dpi;
  const needH = (ph / 25.4) * dpi;
  const eff = Math.max(Math.min(w / (pw / 25.4), h / (ph / 25.4)), Math.min(w / (ph / 25.4), h / (pw / 25.4)));
  return (
    <div className="space-y-4">
      <div className={`${cardCls} grid gap-3 sm:grid-cols-3`}>
        <NumField label="Image width (px)" value={w} onChange={setW} min={1} />
        <NumField label="Image height (px)" value={h} onChange={setH} min={1} />
        <NumField label="Print DPI" value={dpi} onChange={setDpi} min={1} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Print size (in)" value={`${fmt(inW)} x ${fmt(inH)}`} />
        <Stat label="Print size (cm)" value={`${fmt(inW * 2.54)} x ${fmt(inH * 2.54)}`} />
        <Stat label="Print size (mm)" value={`${fmt(inW * 25.4, 1)} x ${fmt(inH * 25.4, 1)}`} />
        <Stat label="Megapixels" value={fmt((w * h) / 1e6)} />
      </div>
      <div className={`${cardCls} grid gap-3 sm:grid-cols-3`}>
        <SelectField label="Target paper" value={paper} onChange={setPaper} options={Object.keys(PRINT)} />
        {paper === 'Custom' && (
          <>
            <NumField label="Width (in)" value={cw} onChange={setCw} />
            <NumField label="Height (in)" value={ch} onChange={setCh} />
          </>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label={`Pixels needed at ${dpi} DPI`} value={`${Math.ceil(needW)} x ${Math.ceil(needH)}`} />
        <Stat label="Effective DPI (best orientation)" value={fmt(eff, 0)} />
        <Stat label="Quality" value={eff >= 300 ? 'Excellent' : eff >= 200 ? 'Good' : eff >= 150 ? 'Fair' : 'Low'} />
      </div>
    </div>
  );
}

export default function DesignCalcTool({ mode = 'px-rem' }: { mode?: DesignCalcMode }) {
  switch (mode) {
    case 'px-rem': return <PxRem />;
    case 'viewport': return <Viewport />;
    case 'grid8': return <Grid8 />;
    case 'golden': return <Golden />;
    case 'typescale': return <TypeScale />;
    default: return <Dpi />;
  }
}
