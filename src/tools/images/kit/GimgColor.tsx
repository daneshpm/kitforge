import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useCopy } from '../../developer/useCopy';
import { CanvasDownload, CanvasView, ColorInput, Panel, Select, SingleImageShell, Slider, Split, btnGhost, useSingleImage } from './ui';
import type { LoadedImage } from './ui';
import { FILTER_LIST, applyFilter, baseName, ctx2d, hexToRgb, imageToCanvas, makeCanvas, medianCut, rgbToHex } from './lib';
import type { FilterId } from './lib';

/* ---------------- Color extractor ---------------- */
function ColorInner({ item }: { item: LoadedImage }) {
  const [count, setCount] = useState(8);
  const { copy, copied } = useCopy();
  const [last, setLast] = useState('');
  const swatches = useMemo(() => {
    const c = imageToCanvas(item.img, 160);
    const d = ctx2d(c).getImageData(0, 0, c.width, c.height);
    const s = medianCut(d.data, count);
    const total = s.reduce((a, b) => a + b.count, 0) || 1;
    const merged = new Map<string, { hex: string; rgb: [number, number, number]; pct: number }>();
    for (const x of s) {
      const hex = rgbToHex(...x.rgb);
      const prev = merged.get(hex);
      if (prev) prev.pct += (x.count / total) * 100;
      else merged.set(hex, { hex, rgb: x.rgb, pct: (x.count / total) * 100 });
    }
    return [...merged.values()];
  }, [item, count]);
  const luma = (r: [number, number, number]) => 0.299 * r[0] + 0.587 * r[1] + 0.114 * r[2];
  const doCopy = (t: string) => { setLast(t); void copy(t); };
  const css = ':root {\n' + swatches.map((s, i) => `  --color-${i + 1}: ${s.hex};`).join('\n') + '\n}';
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Panel>
        <img src={item.url} alt="Source" className="max-h-64 w-full rounded-lg object-contain" />
        <Slider label="Number of colours" value={count} min={2} max={16} onChange={setCount} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnGhost} onClick={() => doCopy(swatches.map((s) => s.hex).join(', '))}>Copy all HEX</button>
          <button type="button" className={btnGhost} onClick={() => doCopy(css)}>Copy CSS variables</button>
          <button type="button" className={btnGhost} onClick={() => doCopy(JSON.stringify(swatches.map((s) => s.hex)))}>Copy JSON</button>
        </div>
        {copied && <p className="flex items-center gap-1 text-xs text-emerald-600"><Check className="h-3 w-3" /> Copied {last.length > 40 ? 'palette' : last}</p>}
      </Panel>
      <div className="lg:col-span-2">
        <div className="flex h-16 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700">
          {swatches.map((s) => <div key={s.hex} style={{ background: s.hex, flexGrow: s.pct }} title={s.hex} />)}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {swatches.map((s) => (
            <button key={s.hex} type="button" onClick={() => doCopy(s.hex)} className="overflow-hidden rounded-xl border border-zinc-200 text-left dark:border-zinc-700">
              <div className="flex h-16 items-end justify-end p-1.5" style={{ background: s.hex, color: luma(s.rgb) > 140 ? '#000' : '#fff' }}><Copy className="h-3.5 w-3.5 opacity-70" /></div>
              <div className="p-2 text-xs"><div className="font-mono font-semibold uppercase">{s.hex}</div><div className="text-zinc-500">rgb({s.rgb.join(', ')})</div><div className="text-zinc-400">{s.pct.toFixed(1)}%</div></div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
export function ColorExtractorTool() {
  const single = useSingleImage();
  return <SingleImageShell single={single}>{(item) => <ColorInner item={item} />}</SingleImageShell>;
}

/* ---------------- Image filters ---------------- */
const LEVEL_LABEL: Partial<Record<FilterId, string>> = { threshold: 'Threshold', solarize: 'Solarize point', gamma: 'Gamma (left darker, right brighter)', hue: 'Hue rotation (0-360 deg)' };
const LEVEL_DEFAULT: Partial<Record<FilterId, number>> = { threshold: 128, solarize: 128, gamma: 64, hue: 60 };

function FiltersInner({ item }: { item: LoadedImage }) {
  const [id, setId] = useState<FilterId>('sepia');
  const [amount, setAmount] = useState(100);
  const [c1, setC1] = useState('#1e1b4b');
  const [c2, setC2] = useState('#fbbf24');
  const [levels, setLevels] = useState(4);
  const [level, setLevel] = useState(128);
  const preview = useMemo(() => imageToCanvas(item.img, 1100), [item]);
  const params = { amount, c1, c2, levels, level };
  const out = useMemo(() => {
    const d = ctx2d(preview).getImageData(0, 0, preview.width, preview.height);
    const r = applyFilter(d, id, params);
    const c = makeCanvas(preview.width, preview.height);
    ctx2d(c).putImageData(r, 0, 0);
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview, id, amount, c1, c2, levels, level]);
  const getFull = () => {
    const full = imageToCanvas(item.img);
    const r = applyFilter(ctx2d(full).getImageData(0, 0, full.width, full.height), id, params);
    ctx2d(full).putImageData(r, 0, 0);
    return full;
  };
  const pick = (v: FilterId) => { setId(v); if (LEVEL_DEFAULT[v] !== undefined) setLevel(LEVEL_DEFAULT[v]!); };
  return (
    <Split
      controls={
        <>
          <Select label="Filter" value={id} onChange={pick} options={FILTER_LIST.map((f) => ({ value: f.id, label: f.label }))} />
          <Slider label="Intensity" value={amount} min={0} max={100} onChange={setAmount} unit="%" />
          {id === 'duotone' && (<><ColorInput label="Shadows" value={c1} onChange={setC1} /><ColorInput label="Highlights" value={c2} onChange={setC2} /></>)}
          {id === 'posterize' && <Slider label="Levels" value={levels} min={2} max={16} onChange={setLevels} />}
          {LEVEL_LABEL[id] && <Slider label={LEVEL_LABEL[id]!} value={level} min={0} max={255} onChange={setLevel} />}
          <p className="text-xs text-zinc-500">Preview uses a reduced copy for speed; the download is processed at full resolution.</p>
        </>
      }
      preview={
        <>
          <CanvasView canvas={out} />
          <CanvasDownload getCanvas={getFull} name={`${baseName(item.file.name)}-${id}`} />
        </>
      }
    />
  );
}
export function ImageFiltersTool() {
  const single = useSingleImage();
  return <SingleImageShell single={single}>{(item) => <FiltersInner item={item} />}</SingleImageShell>;
}

/* ---------------- Remove solid background ---------------- */
function removeBg(src: HTMLCanvasElement, key: [number, number, number], tol: number, soft: number, contiguous: boolean): HTMLCanvasElement {
  const { width: w, height: h } = src;
  const d = ctx2d(src).getImageData(0, 0, w, h);
  const s = d.data;
  const dist = (i: number) => Math.sqrt((s[i] - key[0]) ** 2 + (s[i + 1] - key[1]) ** 2 + (s[i + 2] - key[2]) ** 2);
  const limit = tol + soft;
  let reach: Uint8Array | null = null;
  if (contiguous) {
    reach = new Uint8Array(w * h);
    const stack: number[] = [];
    const push = (p: number) => { if (!reach![p] && dist(p * 4) <= limit) { reach![p] = 1; stack.push(p); } };
    for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
    for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    while (stack.length) {
      const p = stack.pop()!;
      const x = p % w;
      const y = (p / w) | 0;
      if (x > 0) push(p - 1);
      if (x < w - 1) push(p + 1);
      if (y > 0) push(p - w);
      if (y < h - 1) push(p + w);
    }
  }
  for (let p = 0; p < w * h; p++) {
    if (reach && !reach[p]) continue;
    const dd = dist(p * 4);
    if (dd > limit) continue;
    const a = dd <= tol ? 0 : (dd - tol) / (soft || 1);
    s[p * 4 + 3] = Math.min(s[p * 4 + 3], Math.round(a * 255));
  }
  const out = makeCanvas(w, h);
  ctx2d(out).putImageData(d, 0, 0);
  return out;
}

function RemoveBgInner({ item }: { item: LoadedImage }) {
  const work = useMemo(() => imageToCanvas(item.img, 2200), [item]);
  const [key, setKey] = useState<[number, number, number]>(() => {
    const d = ctx2d(work).getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2]];
  });
  const [tol, setTol] = useState(40);
  const [soft, setSoft] = useState(20);
  const [contig, setContig] = useState(true);
  const srcRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = srcRef.current;
    if (!el) return;
    el.width = work.width;
    el.height = work.height;
    el.getContext('2d')?.drawImage(work, 0, 0);
  }, [work]);
  const out = useMemo(() => removeBg(work, key, tol, soft, contig), [work, key, tol, soft, contig]);
  const pickAt = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.min(work.width - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * work.width)));
    const y = Math.min(work.height - 1, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * work.height)));
    const d = ctx2d(work).getImageData(x, y, 1, 1).data;
    setKey([d[0], d[1], d[2]]);
  };
  const hex = rgbToHex(...key);
  return (
    <Split
      controls={
        <>
          <p className="text-xs text-zinc-500">Click the original image to choose the colour to remove (it starts with the top-left pixel).</p>
          <canvas ref={srcRef} onClick={pickAt} className="max-h-48 w-full cursor-crosshair rounded-lg border border-zinc-200 object-contain dark:border-zinc-700" />
          <ColorInput label="Colour to remove" value={hex} onChange={(v) => { if (/^#[0-9a-f]{6}$/i.test(v)) setKey(hexToRgb(v)); }} />
          <Slider label="Tolerance" value={tol} min={0} max={200} onChange={setTol} />
          <Slider label="Edge softness" value={soft} min={0} max={100} onChange={setSoft} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={contig} onChange={(e) => setContig(e.target.checked)} /> Only remove areas connected to the edges</label>
        </>
      }
      preview={
        <>
          <CanvasView canvas={out} />
          <CanvasDownload getCanvas={() => out} name={`${baseName(item.file.name)}-transparent`} formats={['png', 'webp']} />
        </>
      }
    />
  );
}
export function RemoveBackgroundTool() {
  const single = useSingleImage();
  return <SingleImageShell single={single}>{(item) => <RemoveBgInner key={item.url} item={item} />}</SingleImageShell>;
}
