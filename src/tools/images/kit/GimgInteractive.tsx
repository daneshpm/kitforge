import { useEffect, useMemo, useRef, useState } from 'react';
import { Trash2, Undo2 } from 'lucide-react';
import { CanvasDownload, ErrorMsg, Panel, Select, SingleImageShell, Slider, Split, btnGhost, useSingleImage } from './ui';
import type { LoadedImage } from './ui';
import { FileDropzone } from '../../../components/ui/FileDropzone';
import { loadImageFromFile } from '../../../utils/imageUtils';
import { IMG_EXTS, IMG_MIMES, baseName, boxBlur, ctx2d, imageToCanvas, makeCanvas } from './lib';

/* ---------------- Image compare slider ---------------- */
interface Slot { url: string; name: string; w: number; h: number }

export function ImageCompareTool() {
  const [a, setA] = useState<Slot | null>(null);
  const [b, setB] = useState<Slot | null>(null);
  const [pos, setPos] = useState(50);
  const [error, setError] = useState<string | null>(null);
  const urls = useRef<string[]>([]);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);
  const load = async (files: File[], set: (s: Slot) => void, old: Slot | null) => {
    const f = files[0];
    if (!f) return;
    try {
      const { img, url } = await loadImageFromFile(f);
      urls.current.push(url);
      if (old) { URL.revokeObjectURL(old.url); urls.current = urls.current.filter((u) => u !== old.url); }
      set({ url, name: f.name, w: img.naturalWidth, h: img.naturalHeight });
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load image.');
    }
  };
  const move = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (r && r.width > 0) setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };
  const drop = (label: string, slot: Slot | null, set: (s: Slot) => void) => (
    <div className="space-y-1">
      <FileDropzone accept="image/*" acceptedMimeTypes={IMG_MIMES} acceptedExtensions={IMG_EXTS} onFiles={(f) => load(f, set, slot)} label={slot ? `${label}: ${slot.name} (click to replace)` : `Drop the ${label.toLowerCase()} image`} compact enablePaste={false} />
    </div>
  );
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">{drop('Before', a, setA)}{drop('After', b, setB)}</div>
      <ErrorMsg error={error} />
      {a && b ? (
        <Panel>
          <div
            ref={box}
            data-testid="compare-box"
            className="relative mx-auto max-w-full touch-none select-none overflow-hidden rounded-lg"
            style={{ aspectRatio: `${a.w} / ${a.h}`, maxHeight: 560, width: `min(100%, ${(560 * a.w) / a.h}px)` }}
            onPointerDown={(e) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); move(e.clientX); }}
            onPointerMove={(e) => { if (e.buttons) move(e.clientX); }}
          >
            <img src={b.url} alt="After" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
            <img src={a.url} alt="Before" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
            <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${pos}%` }}>
              <div className="absolute top-1/2 -ml-4 -mt-4 flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs text-zinc-700 shadow">&lt;&gt;</div>
            </div>
            <span className="absolute left-2 top-2 rounded bg-black/60 px-1.5 py-0.5 text-[11px] text-white">Before</span>
            <span className="absolute right-2 top-2 rounded bg-black/60 px-1.5 py-0.5 text-[11px] text-white">After</span>
          </div>
          <input type="range" min={0} max={100} value={Math.round(pos)} onChange={(e) => setPos(Number(e.target.value))} aria-label="Comparison position" className="w-full accent-indigo-600" />
          <div className="flex gap-2">
            <button type="button" className={btnGhost} onClick={() => { const t = a; setA(b); setB(t); }}>Swap</button>
            <span className="self-center text-xs text-zinc-500">Before {a.w} x {a.h}, After {b.w} x {b.h}</span>
          </div>
        </Panel>
      ) : <p className="text-sm text-zinc-500">Add both a before and an after image to compare them.</p>}
    </div>
  );
}

/* ---------------- Redact: pixelate / blur / blackout ---------------- */
type Mode = 'pixelate' | 'blur' | 'black';
interface Rect { x: number; y: number; w: number; h: number; mode?: Mode; strength?: number }

function applyRegion(c: HTMLCanvasElement, r: Rect, mode: Mode, strength: number) {
  const x = ctx2d(c);
  const rx = Math.max(0, Math.round(r.x));
  const ry = Math.max(0, Math.round(r.y));
  const rw = Math.min(c.width - rx, Math.round(r.w));
  const rh = Math.min(c.height - ry, Math.round(r.h));
  if (rw < 1 || rh < 1) return;
  if (mode === 'black') { x.fillStyle = '#000'; x.fillRect(rx, ry, rw, rh); return; }
  if (mode === 'blur') {
    const d = x.getImageData(rx, ry, rw, rh);
    boxBlur(d, strength);
    x.putImageData(d, rx, ry);
    return;
  }
  const block = Math.max(2, strength);
  const small = makeCanvas(Math.ceil(rw / block), Math.ceil(rh / block));
  const sx = ctx2d(small);
  sx.imageSmoothingEnabled = true;
  sx.drawImage(c, rx, ry, rw, rh, 0, 0, small.width, small.height);
  x.save();
  x.imageSmoothingEnabled = false;
  x.drawImage(small, 0, 0, small.width, small.height, rx, ry, small.width * block, small.height * block);
  x.restore();
  // trim overflow from the block rounding by redrawing neighbours is unnecessary: clip instead
}

function RedactInner({ item }: { item: LoadedImage }) {
  const base = useMemo(() => imageToCanvas(item.img, 4000), [item]);
  const [rects, setRects] = useState<Rect[]>([]);
  const [drag, setDrag] = useState<Rect | null>(null);
  const [mode, setMode] = useState<Mode>('pixelate');
  const [strength, setStrength] = useState(16);
  const view = useRef<HTMLCanvasElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);

  const compose = (extra: Rect | null, outline: boolean) => {
    const c = makeCanvas(base.width, base.height);
    const x = ctx2d(c);
    x.drawImage(base, 0, 0);
    const all = extra ? [...rects, extra] : rects;
    for (const r of all) {
      const rr = { x: Math.min(r.x, r.x + r.w), y: Math.min(r.y, r.y + r.h), w: Math.abs(r.w), h: Math.abs(r.h) };
      // clip so block upscaling never spills outside the rectangle
      const m = r.mode ?? mode;
      const st = r.strength ?? strength;
      x.save();
      x.beginPath();
      x.rect(Math.round(rr.x), Math.round(rr.y), Math.round(rr.w), Math.round(rr.h));
      x.clip();
      applyRegion(c, rr, m, m === 'blur' ? Math.max(1, Math.round(st / 3)) : st);
      x.restore();
      if (outline && r === extra) {
        x.strokeStyle = '#ef4444';
        x.lineWidth = Math.max(2, c.width / 400);
        x.setLineDash([8, 6]);
        x.strokeRect(rr.x, rr.y, rr.w, rr.h);
      }
    }
    return c;
  };

  useEffect(() => {
    const el = view.current;
    if (!el) return;
    const c = compose(drag, true);
    el.width = c.width;
    el.height = c.height;
    el.getContext('2d')?.drawImage(c, 0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, rects, drag, mode, strength]);

  const pt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * base.width, y: ((e.clientY - r.top) / r.height) * base.height };
  };
  return (
    <Split
      controls={
        <>
          <p className="text-xs text-zinc-500">Drag on the image to draw areas to hide. Each area keeps the effect it was drawn with.</p>
          <Select label="Effect" value={mode} onChange={setMode} options={[{ value: 'pixelate', label: 'Pixelate' }, { value: 'blur', label: 'Blur' }, { value: 'black', label: 'Black box' }]} />
          {mode !== 'black' && <Slider label={mode === 'blur' ? 'Blur strength' : 'Block size'} value={strength} min={4} max={80} onChange={setStrength} unit="px" />}
          <div className="flex gap-2">
            <button type="button" className={btnGhost} disabled={rects.length === 0} onClick={() => setRects((r) => r.slice(0, -1))}><Undo2 className="h-3.5 w-3.5" /> Undo</button>
            <button type="button" className={btnGhost} disabled={rects.length === 0} onClick={() => setRects([])}><Trash2 className="h-3.5 w-3.5" /> Clear</button>
          </div>
          <p className="text-xs text-zinc-500">{rects.length} area(s) hidden. Pixelate and black box are irreversible in the exported file.</p>
        </>
      }
      preview={
        <>
          <div className="flex justify-center rounded-xl border border-zinc-200 bg-zinc-100 p-3 dark:border-zinc-800 dark:bg-zinc-900">
            <canvas
              ref={view}
              data-testid="redact-canvas"
              className="max-h-[520px] max-w-full cursor-crosshair touch-none rounded shadow-xs"
              style={{ width: 'auto', height: 'auto' }}
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); const p = pt(e); start.current = p; setDrag({ x: p.x, y: p.y, w: 0, h: 0 }); }}
              onPointerMove={(e) => { if (!start.current) return; const p = pt(e); setDrag({ x: start.current.x, y: start.current.y, w: p.x - start.current.x, h: p.y - start.current.y }); }}
              onPointerUp={() => {
                if (drag && Math.abs(drag.w) > 3 && Math.abs(drag.h) > 3) setRects((r) => [...r, { x: Math.min(drag.x, drag.x + drag.w), y: Math.min(drag.y, drag.y + drag.h), w: Math.abs(drag.w), h: Math.abs(drag.h), mode, strength }]);
                start.current = null;
                setDrag(null);
              }}
            />
          </div>
          <CanvasDownload getCanvas={() => compose(null, false)} name={`${baseName(item.file.name)}-redacted`} />
        </>
      }
    />
  );
}
export function RedactTool() {
  const single = useSingleImage();
  return <SingleImageShell single={single}>{(item) => <RedactInner key={item.url} item={item} />}</SingleImageShell>;
}
