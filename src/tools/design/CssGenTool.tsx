import { useMemo, useState, type CSSProperties } from 'react';
import { ColorField, CodeOut, NumField, SelectField, Slider, cardCls } from '../utilkit/kit';

export type CssMode =
  | 'shadow'
  | 'radius'
  | 'text-shadow'
  | 'glass'
  | 'neumorphism'
  | 'brutalism'
  | 'button'
  | 'blob'
  | 'clamp'
  | 'pattern'
  | 'mesh';

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0');
  const n = /^[0-9a-fA-F]{6}$/.test(f.slice(0, 6)) ? parseInt(f.slice(0, 6), 16) : 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgba = (hex: string, a: number) => {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};
const shade = (hex: string, amt: number) => {
  const [r, g, b] = hexToRgb(hex).map((v) => Math.max(0, Math.min(255, Math.round(v + amt))));
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};

/** Deterministic blob path (closed smooth curve through n points around a circle). */
export function blobPath(seed: number, points: number, variance: number, size = 200): string {
  let s = seed >>> 0 || 1;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const c = size / 2;
  const pts: [number, number][] = [];
  for (let i = 0; i < points; i++) {
    const ang = (i / points) * Math.PI * 2;
    const r = (c * 0.55) + c * 0.4 * (1 - variance / 100 * rnd());
    pts.push([c + Math.cos(ang) * r, c + Math.sin(ang) * r]);
  }
  const mid = (a: [number, number], b: [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const f = (n: number) => n.toFixed(1);
  let d = '';
  for (let i = 0; i < points; i++) {
    const p = pts[i];
    const next = pts[(i + 1) % points];
    const m0 = mid(pts[(i - 1 + points) % points], p);
    const m1 = mid(p, next);
    if (i === 0) d += `M${f(m0[0])},${f(m0[1])}`;
    d += ` Q${f(p[0])},${f(p[1])} ${f(m1[0])},${f(m1[1])}`;
  }
  return d + ' Z';
}

export function clampValue(minPx: number, maxPx: number, minVw: number, maxVw: number, root = 16) {
  const slope = (maxPx - minPx) / (maxVw - minVw);
  const intercept = minPx - slope * minVw;
  const r = (n: number) => +n.toFixed(4);
  return `clamp(${r(minPx / root)}rem, ${r(intercept / root)}rem + ${r(slope * 100)}vw, ${r(maxPx / root)}rem)`;
}

const PATTERNS = ['dots', 'grid', 'stripes', 'checker', 'zigzag', 'waves', 'diagonal'] as const;

export function patternCss(kind: string, c1: string, c2: string, size: number): string {
  const s = size;
  switch (kind) {
    case 'dots':
      return `background-color: ${c1};\nbackground-image: radial-gradient(${c2} 20%, transparent 21%);\nbackground-size: ${s}px ${s}px;`;
    case 'grid':
      return `background-color: ${c1};\nbackground-image: linear-gradient(${c2} 1px, transparent 1px), linear-gradient(90deg, ${c2} 1px, transparent 1px);\nbackground-size: ${s}px ${s}px;`;
    case 'stripes':
      return `background-image: repeating-linear-gradient(90deg, ${c1} 0 ${s / 2}px, ${c2} ${s / 2}px ${s}px);`;
    case 'diagonal':
      return `background-image: repeating-linear-gradient(45deg, ${c1} 0 ${s / 2}px, ${c2} ${s / 2}px ${s}px);`;
    case 'checker':
      return `background-color: ${c1};\nbackground-image: conic-gradient(${c2} 25%, transparent 0 50%, ${c2} 0 75%, transparent 0);\nbackground-size: ${s}px ${s}px;`;
    case 'zigzag':
      return `background-color: ${c1};\nbackground-image: linear-gradient(135deg, ${c2} 25%, transparent 25%), linear-gradient(225deg, ${c2} 25%, transparent 25%), linear-gradient(45deg, ${c2} 25%, transparent 25%), linear-gradient(315deg, ${c2} 25%, ${c1} 25%);\nbackground-position: ${s / 2}px 0, ${s / 2}px 0, 0 0, 0 0;\nbackground-size: ${s}px ${s}px;`;
    default:
      return `background-color: ${c1};\nbackground-image: radial-gradient(circle at 100% 50%, transparent 20%, ${c2} 21%, ${c2} 34%, transparent 35%), radial-gradient(circle at 0% 50%, transparent 20%, ${c2} 21%, ${c2} 34%, transparent 35%);\nbackground-size: ${s}px ${s}px;`;
  }
}

function parseDecl(css: string): CSSProperties {
  const out: Record<string, string> = {};
  for (const line of css.split(';')) {
    const i = line.indexOf(':');
    if (i < 0) continue;
    const k = line.slice(0, i).trim().replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
    if (k) out[k] = line.slice(i + 1).trim();
  }
  return out as CSSProperties;
}

export default function CssGenTool({ mode = 'shadow' }: { mode?: CssMode }) {
  // shared state
  const [color, setColor] = useState('#6366f1');
  const [color2, setColor2] = useState('#ec4899');
  const [bg, setBg] = useState('#e0e5ec');
  const [x, setX] = useState(0);
  const [y, setY] = useState(10);
  const [blur, setBlur] = useState(25);
  const [spread, setSpread] = useState(-5);
  const [opacity, setOpacity] = useState(0.25);
  const [inset, setInset] = useState(false);
  const [radius, setRadius] = useState([24, 24, 24, 24]);
  const [linked, setLinked] = useState(true);
  const [alpha, setAlpha] = useState(0.2);
  const [dist, setDist] = useState(10);
  const [border, setBorder] = useState(3);
  const [shape, setShape] = useState<'raised' | 'pressed' | 'flat'>('raised');
  const [btnPad, setBtnPad] = useState(12);
  const [btnRadius, setBtnRadius] = useState(10);
  const [btnStyle, setBtnStyle] = useState<'solid' | 'outline' | 'gradient' | 'soft'>('solid');
  const [seed, setSeed] = useState(7);
  const [pts, setPts] = useState(7);
  const [variance, setVariance] = useState(60);
  const [minPx, setMinPx] = useState(16);
  const [maxPx, setMaxPx] = useState(32);
  const [minVw, setMinVw] = useState(320);
  const [maxVw, setMaxVw] = useState(1280);
  const [prop, setProp] = useState('font-size');
  const [pat, setPat] = useState<(typeof PATTERNS)[number]>('dots');
  const [pSize, setPSize] = useState(24);
  const [meshSeed, setMeshSeed] = useState(3);
  const [txt, setTxt] = useState('Hello KitForge');

  const out = useMemo(() => {
    let css = '';
    let previewSrc = '';
    switch (mode) {
      case 'shadow':
        css = `box-shadow: ${inset ? 'inset ' : ''}${x}px ${y}px ${blur}px ${spread}px ${rgba(color, opacity)};`;
        break;
      case 'text-shadow':
        css = `text-shadow: ${x}px ${y}px ${blur}px ${rgba(color, opacity)};`;
        break;
      case 'radius': {
        const [a, b, c, d] = radius;
        css = a === b && b === c && c === d ? `border-radius: ${a}px;` : `border-radius: ${a}px ${b}px ${c}px ${d}px;`;
        break;
      }
      case 'glass':
        css = `background: ${rgba('#ffffff', alpha)};\nborder-radius: 16px;\nbox-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);\nbackdrop-filter: blur(${blur}px);\n-webkit-backdrop-filter: blur(${blur}px);\nborder: 1px solid ${rgba('#ffffff', 0.3)};`;
        break;
      case 'neumorphism': {
        const d = dist;
        const light = shade(bg, 40);
        const dark = shade(bg, -40);
        const bgs =
          shape === 'flat'
            ? bg
            : `linear-gradient(${shape === 'raised' ? 145 : 325}deg, ${shade(bg, 12)}, ${shade(bg, -12)})`;
        const sh =
          shape === 'pressed'
            ? `inset ${d}px ${d}px ${d * 2}px ${dark}, inset -${d}px -${d}px ${d * 2}px ${light}`
            : `${d}px ${d}px ${d * 2}px ${dark}, -${d}px -${d}px ${d * 2}px ${light}`;
        css = `background: ${bgs};\nborder-radius: 24px;\nbox-shadow: ${sh};`;
        break;
      }
      case 'brutalism':
        css = `background: ${color};\nborder: ${border}px solid #000000;\nbox-shadow: ${dist}px ${dist}px 0 #000000;\nborder-radius: 0;\nfont-weight: 800;\ntext-transform: uppercase;`;
        break;
      case 'button': {
        const base = `padding: ${btnPad}px ${btnPad * 2}px;\nborder-radius: ${btnRadius}px;\nfont-weight: 600;\ncursor: pointer;\ntransition: all 0.2s ease;`;
        const v =
          btnStyle === 'solid'
            ? `background: ${color};\ncolor: #ffffff;\nborder: none;`
            : btnStyle === 'outline'
              ? `background: transparent;\ncolor: ${color};\nborder: 2px solid ${color};`
              : btnStyle === 'soft'
                ? `background: ${rgba(color, 0.15)};\ncolor: ${color};\nborder: none;`
                : `background: linear-gradient(135deg, ${color}, ${color2});\ncolor: #ffffff;\nborder: none;`;
        previewSrc = `${base}\n${v}`;
        css = `.btn {\n  ${previewSrc.replace(/\n/g, '\n  ')}\n}\n\n.btn:hover {\n  filter: brightness(1.1);\n}`;
        break;
      }
      case 'blob':
        css = `clip-path: path('${blobPath(seed, pts, variance)}');`;
        break;
      case 'clamp':
        css = [minPx, maxPx, minVw, maxVw].every(Number.isFinite) && maxVw !== minVw
          ? `${prop}: ${clampValue(minPx, maxPx, minVw, maxVw)};`
          : '/* Enter valid numbers; max viewport must differ from min viewport. */';
        break;
      case 'pattern':
        css = patternCss(pat, color, color2, pSize);
        break;
      case 'mesh': {
        let s = meshSeed * 9301 + 49297;
        const r = () => {
          s = (s * 9301 + 49297) % 233280;
          return s / 233280;
        };
        const cols = [color, color2, shade(color, 60), shade(color2, -50)];
        const layers = cols.map((c) => `radial-gradient(at ${Math.round(r() * 100)}% ${Math.round(r() * 100)}%, ${c} 0px, transparent 55%)`);
        css = `background-color: ${shade(color, -70)};\nbackground-image: ${layers.join(',\n  ')};`;
        break;
      }
    }
    const preview: CSSProperties = parseDecl(previewSrc || css);
    return { css, preview };
  }, [mode, color, color2, bg, x, y, blur, spread, opacity, inset, radius, alpha, dist, border, shape, btnPad, btnRadius, btnStyle, seed, pts, variance, minPx, maxPx, minVw, maxVw, prop, pat, pSize, meshSeed]);

  const previewBox = (() => {
    const base: CSSProperties = { ...out.preview };
    if (mode === 'glass')
      return (
        <div className="flex h-56 items-center justify-center rounded-xl" style={{ background: `linear-gradient(135deg, ${color}, ${color2})` }}>
          <div style={{ ...base, width: 200, height: 120 }} className="flex items-center justify-center text-white">Glass</div>
        </div>
      );
    if (mode === 'neumorphism')
      return (
        <div className="flex h-56 items-center justify-center rounded-xl" style={{ background: bg }}>
          <div style={{ ...base, width: 160, height: 120 }} />
        </div>
      );
    if (mode === 'brutalism')
      return (
        <div className="flex h-56 items-center justify-center rounded-xl bg-amber-50">
          <div style={{ ...base, padding: '16px 28px', color: '#000' }}>Click me</div>
        </div>
      );
    if (mode === 'button')
      return (
        <div className="flex h-56 items-center justify-center rounded-xl bg-zinc-100 dark:bg-zinc-800">
          <button type="button" style={base}>Button</button>
        </div>
      );
    if (mode === 'text-shadow')
      return (
        <div className="flex h-56 items-center justify-center rounded-xl bg-zinc-100 dark:bg-zinc-800">
          <span style={{ ...base, fontSize: 48, fontWeight: 800 }} className="text-zinc-800 dark:text-zinc-100">{txt}</span>
        </div>
      );
    if (mode === 'blob')
      return (
        <div className="flex h-56 items-center justify-center rounded-xl bg-zinc-100 dark:bg-zinc-800">
          <svg viewBox="0 0 200 200" className="h-48 w-48" data-testid="blob-svg">
            <path d={blobPath(seed, pts, variance)} fill={color} />
          </svg>
        </div>
      );
    if (mode === 'clamp')
      return (
        <div className="flex h-56 items-center justify-center overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800">
          {prop === 'font-size' ? <span style={base} className="text-zinc-800 dark:text-zinc-100">Fluid text</span>
            : prop === 'gap' ? <div className="flex" style={base}><div className="h-12 w-16 rounded bg-indigo-500" /><div className="h-12 w-16 rounded bg-pink-500" /></div>
            : prop === 'width' ? <div className="h-12 max-w-full rounded bg-indigo-500" style={base} />
            : <div className="rounded border-2 border-dashed border-indigo-500 text-sm text-zinc-800 dark:text-zinc-100" style={base}>{prop}</div>}
        </div>
      );
    if (mode === 'pattern' || mode === 'mesh') return <div className="h-56 rounded-xl border border-zinc-200 dark:border-zinc-700" style={base} />;
    return (
      <div className="flex h-56 items-center justify-center rounded-xl bg-zinc-100 dark:bg-zinc-800">
        <div style={{ ...base, width: 140, height: 140, background: mode === 'shadow' || mode === 'radius' ? '#fff' : undefined, border: mode === 'radius' ? `2px solid ${color}` : undefined }} />
      </div>
    );
  })();

  const needsColor = ['shadow', 'text-shadow', 'brutalism', 'button', 'blob', 'pattern', 'mesh', 'glass', 'radius'].includes(mode);
  const needsColor2 = ['button', 'pattern', 'mesh', 'glass'].includes(mode);
  const showXY = ['shadow', 'text-shadow'].includes(mode);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className={`${cardCls} space-y-3`}>
        {needsColor && <ColorField label={mode === 'pattern' ? 'Background color' : mode === 'glass' ? 'Backdrop color A' : 'Color'} value={color} onChange={setColor} />}
        {needsColor2 && <ColorField label={mode === 'pattern' ? 'Pattern color' : mode === 'glass' ? 'Backdrop color B' : 'Second color'} value={color2} onChange={setColor2} />}
        {mode === 'neumorphism' && <ColorField label="Base color" value={bg} onChange={setBg} />}
        {showXY && (
          <>
            <Slider label="Offset X" value={x} onChange={setX} min={-100} max={100} unit="px" />
            <Slider label="Offset Y" value={y} onChange={setY} min={-100} max={100} unit="px" />
          </>
        )}
        {(showXY || mode === 'glass') && <Slider label="Blur" value={blur} onChange={setBlur} min={0} max={100} unit="px" />}
        {mode === 'shadow' && (
          <>
            <Slider label="Spread" value={spread} onChange={setSpread} min={-50} max={50} unit="px" />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={inset} onChange={(e) => setInset(e.target.checked)} /> Inset</label>
          </>
        )}
        {showXY && <Slider label="Opacity" value={opacity} onChange={setOpacity} min={0} max={1} step={0.01} />}
        {mode === 'text-shadow' && <input className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900" value={txt} onChange={(e) => setTxt(e.target.value)} aria-label="Preview text" />}
        {mode === 'radius' && (
          <>
            {['Top-left', 'Top-right', 'Bottom-right', 'Bottom-left'].map((l, i) => (
              <Slider
                key={l}
                label={l}
                value={radius[i]}
                min={0}
                max={150}
                unit="px"
                onChange={(v) => setRadius(linked ? [v, v, v, v] : radius.map((r, j) => (j === i ? v : r)))}
              />
            ))}
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={linked} onChange={(e) => setLinked(e.target.checked)} /> Link all corners</label>
          </>
        )}
        {mode === 'glass' && <Slider label="Transparency" value={alpha} onChange={setAlpha} min={0.05} max={0.8} step={0.01} />}
        {(mode === 'neumorphism' || mode === 'brutalism') && <Slider label="Distance" value={dist} onChange={setDist} min={2} max={40} unit="px" />}
        {mode === 'neumorphism' && <SelectField label="Shape" value={shape} onChange={setShape} options={['raised', 'pressed', 'flat']} />}
        {mode === 'brutalism' && <Slider label="Border width" value={border} onChange={setBorder} min={1} max={10} unit="px" />}
        {mode === 'button' && (
          <>
            <SelectField label="Style" value={btnStyle} onChange={setBtnStyle} options={['solid', 'outline', 'gradient', 'soft']} />
            <Slider label="Padding" value={btnPad} onChange={setBtnPad} min={4} max={32} unit="px" />
            <Slider label="Radius" value={btnRadius} onChange={setBtnRadius} min={0} max={50} unit="px" />
          </>
        )}
        {mode === 'blob' && (
          <>
            <Slider label="Points" value={pts} onChange={setPts} min={3} max={14} />
            <Slider label="Randomness" value={variance} onChange={setVariance} min={0} max={100} />
            <div className="flex gap-2">
              <NumField label="Seed" value={seed} onChange={(n) => setSeed(Number.isFinite(n) ? n : 1)} />
              <button type="button" className="mt-6 rounded-lg border border-zinc-300 px-3 text-sm dark:border-zinc-700" onClick={() => setSeed(Math.floor(Math.random() * 99999))}>Randomize</button>
            </div>
          </>
        )}
        {mode === 'clamp' && (
          <>
            <SelectField label="Property" value={prop} onChange={setProp} options={['font-size', 'padding', 'margin', 'gap', 'width']} />
            <div className="grid grid-cols-2 gap-3">
              <NumField label="Min size (px)" value={minPx} onChange={setMinPx} />
              <NumField label="Max size (px)" value={maxPx} onChange={setMaxPx} />
              <NumField label="Min viewport (px)" value={minVw} onChange={setMinVw} />
              <NumField label="Max viewport (px)" value={maxVw} onChange={setMaxVw} />
            </div>
          </>
        )}
        {mode === 'pattern' && (
          <>
            <SelectField label="Pattern" value={pat} onChange={setPat} options={PATTERNS} />
            <Slider label="Size" value={pSize} onChange={setPSize} min={6} max={120} unit="px" />
          </>
        )}
        {mode === 'mesh' && (
          <div className="flex gap-2">
            <NumField label="Seed" value={meshSeed} onChange={(n) => setMeshSeed(Number.isFinite(n) ? n : 1)} />
            <button type="button" className="mt-6 rounded-lg border border-zinc-300 px-3 text-sm dark:border-zinc-700" onClick={() => setMeshSeed(Math.floor(Math.random() * 9999))}>Randomize</button>
          </div>
        )}
      </div>
      <div className="space-y-4">
        {previewBox}
        <CodeOut text={out.css} label="CSS" />
      </div>
    </div>
  );
}
