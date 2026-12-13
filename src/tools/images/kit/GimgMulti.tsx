import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import { ArrowDown, ArrowUp, Download, Package, Trash2 } from 'lucide-react';
import { FileDropzone } from '../../../components/ui/FileDropzone';
import { useStagedFiles } from '../../../hooks/useStagedFiles';
import { downloadBlob, formatBytes } from '../../../utils/fileUtils';
import { loadImageFromFile } from '../../../utils/imageUtils';
import { CanvasDownload, CanvasView, ColorInput, ErrorMsg, Field, Panel, Select, SingleImageShell, Slider, Split, btnGhost, btnPrimary, inputCls, useSingleImage } from './ui';
import type { LoadedImage } from './ui';
import { baseName, ctx2d, encodeGif, exportCanvas, imgSize, makeCanvas, scaleTo, uniqueName } from './lib';
import type { OutFmt } from './lib';

interface Item { id: number; file: File; img: HTMLImageElement; url: string }
let itemSeq = 1;

function useMultiImages() {
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState<string | null>(null);
  const urls = useRef<string[]>([]);
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);
  const add = useCallback(async (files: File[]) => {
    const added: Item[] = [];
    const errs: string[] = [];
    for (const f of files) {
      try {
        const { img, url } = await loadImageFromFile(f);
        urls.current.push(url);
        added.push({ id: itemSeq++, file: f, img, url });
      } catch (e) {
        errs.push(e instanceof Error ? e.message : `Could not load ${f.name}`);
      }
    }
    setError(errs.length ? errs.join(' ') : null);
    if (added.length) setItems((cur) => [...cur, ...added]);
  }, []);
  const remove = (id: number) => setItems((c) => {
    const gone = c.find((i) => i.id === id);
    if (gone) { URL.revokeObjectURL(gone.url); urls.current = urls.current.filter((u) => u !== gone.url); }
    return c.filter((i) => i.id !== id);
  });
  const move = (id: number, d: number) => setItems((c) => {
    const i = c.findIndex((x) => x.id === id);
    const j = i + d;
    if (i < 0 || j < 0 || j >= c.length) return c;
    const n = [...c];
    [n[i], n[j]] = [n[j], n[i]];
    return n;
  });
  const clear = () => { urls.current.forEach((u) => URL.revokeObjectURL(u)); urls.current = []; setItems([]); };
  useStagedFiles(add);
  return { items, error, add, remove, move, clear };
}

function ItemList({ m }: { m: ReturnType<typeof useMultiImages> }) {
  return (
    <ul className="space-y-1.5">
      {m.items.map((it, i) => (
        <li key={it.id} className="flex items-center gap-2 rounded-lg border border-zinc-200 p-1.5 text-xs dark:border-zinc-700">
          <img src={it.url} alt="" className="h-9 w-9 rounded object-cover" />
          <span className="min-w-0 flex-1 truncate">{it.file.name}</span>
          <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => m.move(it.id, -1)} className="p-1 disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
          <button type="button" aria-label="Move down" disabled={i === m.items.length - 1} onClick={() => m.move(it.id, 1)} className="p-1 disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
          <button type="button" aria-label="Remove" onClick={() => m.remove(it.id)} className="p-1 text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
        </li>
      ))}
    </ul>
  );
}

function MultiDrop({ m, label }: { m: ReturnType<typeof useMultiImages>; label: string }) {
  return <FileDropzone accept="image/*" acceptedMimeTypes={['image/*']} acceptedExtensions={['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.avif']} multiple onFiles={m.add} label={label} compact={m.items.length > 0} />;
}

/* ---------------- Stitch ---------------- */
export function ImageStitchTool() {
  const m = useMultiImages();
  const [dir, setDir] = useState<'v' | 'h'>('v');
  const [gap, setGap] = useState(0);
  const [bg, setBg] = useState('#ffffff');
  const [match, setMatch] = useState(true);
  const [align, setAlign] = useState<'start' | 'center' | 'end'>('center');
  const canvas = useMemo(() => {
    if (m.items.length < 1) return null;
    const vertical = dir === 'v';
    const sizes = m.items.map((i) => imgSize(i.img));
    const cross = match ? Math.max(...sizes.map((s) => (vertical ? s.w : s.h))) : 0;
    const dims = sizes.map((s) => {
      if (!match) return s;
      const k = cross / (vertical ? s.w : s.h);
      return { w: s.w * k, h: s.h * k };
    });
    const main = dims.reduce((a, d) => a + (vertical ? d.h : d.w), 0) + gap * (dims.length - 1);
    const crossMax = Math.max(...dims.map((d) => (vertical ? d.w : d.h)));
    let W = vertical ? crossMax : main;
    let H = vertical ? main : crossMax;
    const k = Math.min(1, 16000 / Math.max(W, H), 120e6 / (W * H));
    W *= k; H *= k;
    const c = makeCanvas(W, H);
    const x = ctx2d(c);
    x.fillStyle = bg;
    x.fillRect(0, 0, c.width, c.height);
    x.imageSmoothingQuality = 'high';
    let pos = 0;
    m.items.forEach((it, i) => {
      const d = { w: dims[i].w * k, h: dims[i].h * k };
      const space = vertical ? c.width : c.height;
      const own = vertical ? d.w : d.h;
      const off = align === 'start' ? 0 : align === 'end' ? space - own : (space - own) / 2;
      const sc = scaleTo(it.img, sizes[i].w, sizes[i].h, d.w, d.h);
      if (vertical) x.drawImage(sc, off, pos); else x.drawImage(sc, pos, off);
      pos += (vertical ? d.h : d.w) + gap * k;
    });
    return c;
  }, [m.items, dir, gap, bg, match, align]);
  return (
    <div className="space-y-4">
      <MultiDrop m={m} label="Drop 2 or more images to combine" />
      <ErrorMsg error={m.error} />
      {m.items.length > 0 && (
        <Split
          controls={
            <>
              <ItemList m={m} />
              <button type="button" className={btnGhost} onClick={m.clear}>Clear all</button>
              <Select label="Direction" value={dir} onChange={setDir} options={[{ value: 'v', label: 'Vertical (stacked)' }, { value: 'h', label: 'Horizontal (side by side)' }]} />
              <Slider label="Gap" value={gap} min={0} max={200} onChange={setGap} unit="px" />
              <ColorInput label="Background" value={bg} onChange={setBg} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={match} onChange={(e) => setMatch(e.target.checked)} /> Scale to a matching {dir === 'v' ? 'width' : 'height'}</label>
              {!match && <Select label="Alignment" value={align} onChange={setAlign} options={[{ value: 'start', label: 'Start' }, { value: 'center', label: 'Center' }, { value: 'end', label: 'End' }]} />}
            </>
          }
          preview={<><CanvasView canvas={canvas} /><CanvasDownload getCanvas={() => canvas} name="combined" formats={['png', 'jpg', 'webp']} flatten={bg} disabled={!canvas} /></>}
        />
      )}
    </div>
  );
}

/* ---------------- Splitter ---------------- */
function SplitInner({ item }: { item: LoadedImage }) {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [fmt, setFmt] = useState<OutFmt>('png');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { w, h } = imgSize(item.img);
  const preview = useMemo(() => {
    const c = makeCanvas(Math.min(w, 900), (Math.min(w, 900) / w) * h);
    const x = ctx2d(c);
    x.drawImage(item.img, 0, 0, c.width, c.height);
    x.strokeStyle = '#ef4444';
    x.lineWidth = 2;
    x.setLineDash([8, 6]);
    for (let i = 1; i < cols; i++) { x.beginPath(); x.moveTo((c.width * i) / cols, 0); x.lineTo((c.width * i) / cols, c.height); x.stroke(); }
    for (let i = 1; i < rows; i++) { x.beginPath(); x.moveTo(0, (c.height * i) / rows); x.lineTo(c.width, (c.height * i) / rows); x.stroke(); }
    return c;
  }, [item, rows, cols, w, h]);
  const go = async () => {
    setBusy(true);
    setError(null);
    try {
      const zip = new JSZip();
      const base = baseName(item.file.name);
      for (let r = 0; r < rows; r++) {
        for (let cI = 0; cI < cols; cI++) {
          const x0 = Math.round((w * cI) / cols);
          const x1 = Math.round((w * (cI + 1)) / cols);
          const y0 = Math.round((h * r) / rows);
          const y1 = Math.round((h * (r + 1)) / rows);
          const t = makeCanvas(x1 - x0, y1 - y0);
          ctx2d(t).drawImage(item.img, x0, y0, x1 - x0, y1 - y0, 0, 0, x1 - x0, y1 - y0);
          zip.file(`${base}-r${r + 1}-c${cI + 1}.${fmt}`, await exportCanvas(t, fmt));
        }
      }
      downloadBlob(await zip.generateAsync({ type: 'blob' }), `${base}-tiles.zip`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Split failed.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Split
      controls={
        <>
          <Slider label="Columns" value={cols} min={1} max={20} onChange={setCols} />
          <Slider label="Rows" value={rows} min={1} max={20} onChange={setRows} />
          <div className="flex flex-wrap gap-1.5">
            {([[3, 1, 'Instagram 3x1'], [3, 3, 'Grid 3x3'], [2, 2, '2x2'], [1, 2, 'Halves']] as [number, number, string][]).map(([c, r, l]) => <button key={l} type="button" className={btnGhost} onClick={() => { setCols(c); setRows(r); }}>{l}</button>)}
          </div>
          <Select label="Tile format" value={fmt} onChange={setFmt} options={[{ value: 'png', label: 'PNG' }, { value: 'jpg', label: 'JPG' }, { value: 'webp', label: 'WebP' }]} />
          <p className="text-xs text-zinc-500">{rows * cols} tiles of about {Math.round(w / cols)} x {Math.round(h / rows)} px</p>
          <button type="button" onClick={go} disabled={busy} className={btnPrimary}><Package className="h-4 w-4" /> {busy ? 'Splitting...' : 'Download tiles (.zip)'}</button>
          <ErrorMsg error={error} />
        </>
      }
      preview={<CanvasView canvas={preview} checker={false} />}
    />
  );
}
export function ImageSplitterTool() {
  const single = useSingleImage();
  return <SingleImageShell single={single}>{(item) => <SplitInner key={item.url} item={item} />}</SingleImageShell>;
}

/* ---------------- GIF maker ---------------- */
export function GifMakerTool() {
  const m = useMultiImages();
  const [width, setWidth] = useState(480);
  const [delay, setDelay] = useState(500);
  const [loop, setLoop] = useState(0);
  const [fit, setFit] = useState<'contain' | 'cover'>('contain');
  const [bg, setBg] = useState('#ffffff');
  const [pingpong, setPingpong] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sig = `${m.items.map((i) => i.id).join(',')}|${width}|${delay}|${loop}|${fit}|${bg}|${pingpong}`;
  const [stored, setResult] = useState<{ blob: Blob; url: string; w: number; h: number; frames: number; sig: string } | null>(null);
  const result = stored && stored.sig === sig ? stored : null;
  useEffect(() => () => { if (stored) URL.revokeObjectURL(stored.url); }, [stored]);
  const build = async () => {
    if (m.items.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      await new Promise((r) => setTimeout(r, 30));
      const first = imgSize(m.items[0].img);
      const W = Math.max(8, Math.min(1000, Math.round(width)));
      const H = Math.max(8, Math.round((W * first.h) / first.w));
      const frames = m.items.map((it) => {
        const { w, h } = imgSize(it.img);
        const k = fit === 'cover' ? Math.max(W / w, H / h) : Math.min(W / w, H / h);
        const c = makeCanvas(W, H);
        const x = ctx2d(c);
        x.fillStyle = bg;
        x.fillRect(0, 0, W, H);
        const sc = scaleTo(it.img, w, h, w * k, h * k);
        x.drawImage(sc, (W - w * k) / 2, (H - h * k) / 2);
        return { data: x.getImageData(0, 0, W, H).data };
      });
      const seq = pingpong && frames.length > 2 ? [...frames, ...frames.slice(1, -1).reverse()] : frames;
      const blob = encodeGif(seq, W, H, { delayMs: delay, loop });
      setResult((old) => { if (old) URL.revokeObjectURL(old.url); return { blob, url: URL.createObjectURL(blob), w: W, h: H, frames: seq.length, sig }; });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'GIF creation failed.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-4">
      <MultiDrop m={m} label="Drop images (frames, in order) to make an animated GIF" />
      <ErrorMsg error={m.error} />
      {m.items.length > 0 && (
        <Split
          controls={
            <>
              <ItemList m={m} />
              <button type="button" className={btnGhost} onClick={m.clear}>Clear all</button>
              <Field label="Width (px, max 1000)"><input type="number" min={8} max={1000} value={width} onChange={(e) => setWidth(Number(e.target.value) || 8)} className={inputCls} /></Field>
              <Slider label="Frame delay" value={delay} min={20} max={3000} step={10} onChange={setDelay} unit="ms" />
              <Field label="Loops (0 = forever)"><input type="number" min={0} max={65535} value={loop} onChange={(e) => setLoop(Math.max(0, Number(e.target.value) || 0))} className={inputCls} /></Field>
              <Select label="Frame fit" value={fit} onChange={setFit} options={[{ value: 'contain', label: 'Contain' }, { value: 'cover', label: 'Cover (crop)' }]} />
              <ColorInput label="Background" value={bg} onChange={setBg} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={pingpong} onChange={(e) => setPingpong(e.target.checked)} /> Ping-pong (forward then back)</label>
              <button type="button" onClick={build} disabled={busy} className={btnPrimary}>{busy ? 'Encoding...' : 'Create GIF'}</button>
              <ErrorMsg error={error} />
            </>
          }
          preview={
            <Panel>
              {result ? (
                <div className="space-y-3">
                  <img src={result.url} alt="Animated GIF preview" data-testid="gif-out" className="max-h-[420px] rounded-lg border border-zinc-200 dark:border-zinc-700" />
                  <p className="text-xs text-zinc-500">{result.w} x {result.h} px, {result.frames} frames, {formatBytes(result.blob.size)}</p>
                  <button type="button" className={btnPrimary} onClick={() => downloadBlob(result.blob, 'animation.gif')}><Download className="h-4 w-4" /> Download GIF</button>
                </div>
              ) : <p className="text-sm text-zinc-500">Arrange your frames, then press Create GIF. {m.items.length < 2 ? 'Add at least 2 images for animation.' : ''}</p>}
            </Panel>
          }
        />
      )}
    </div>
  );
}

/* ---------------- Batch resizer ---------------- */
interface Done { name: string; blob: Blob; w: number; h: number; from: number }

export function BatchResizerTool() {
  const m = useMultiImages();
  const [mode, setMode] = useState<'width' | 'height' | 'fit' | 'percent'>('width');
  const [bw, setBw] = useState(1200);
  const [bh, setBh] = useState(800);
  const [pct, setPct] = useState(50);
  const [noUp, setNoUp] = useState(true);
  const [fmt, setFmt] = useState<'keep' | OutFmt>('keep');
  const [quality, setQuality] = useState(0.9);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneStore, setDone] = useState<{ sig: string; list: Done[] }>({ sig: '', list: [] });
  const sig = `${m.items.map((i) => i.id).join(',')}|${mode}|${bw}|${bh}|${pct}|${noUp}|${fmt}|${quality}`;
  const done = doneStore.sig === sig ? doneStore.list : [];
  const run = async () => {
    setBusy(true);
    setError(null);
    try {
      const used = new Set<string>();
      const out: Done[] = [];
      for (const it of m.items) {
        const { w, h } = imgSize(it.img);
        let k = 1;
        if (mode === 'width') k = bw / w;
        else if (mode === 'height') k = bh / h;
        else if (mode === 'percent') k = pct / 100;
        else k = Math.min(bw / w, bh / h);
        if (noUp && mode !== 'percent') k = Math.min(1, k);
        const nw = Math.max(1, Math.round(w * k));
        const nh = Math.max(1, Math.round(h * k));
        const c = scaleTo(it.img, w, h, nw, nh);
        const f: OutFmt = fmt !== 'keep' ? fmt : it.file.type === 'image/jpeg' ? 'jpg' : it.file.type === 'image/webp' ? 'webp' : 'png';
        const blob = await exportCanvas(c, f, quality);
        out.push({ name: uniqueName(`${baseName(it.file.name)}-${nw}x${nh}.${f}`, used), blob, w: nw, h: nh, from: it.file.size });
      }
      setDone({ sig, list: out });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Resize failed.');
    } finally {
      setBusy(false);
    }
  };
  const zipAll = async () => {
    const zip = new JSZip();
    done.forEach((d) => zip.file(d.name, d.blob));
    downloadBlob(await zip.generateAsync({ type: 'blob' }), 'resized-images.zip');
  };
  return (
    <div className="space-y-4">
      <MultiDrop m={m} label="Drop images to resize in batch" />
      <ErrorMsg error={m.error} />
      {m.items.length > 0 && (
        <Split
          controls={
            <>
              <p className="text-xs text-zinc-500">{m.items.length} image(s)</p>
              <ItemList m={m} />
              <button type="button" className={btnGhost} onClick={m.clear}>Clear all</button>
              <Select label="Resize by" value={mode} onChange={setMode} options={[{ value: 'width', label: 'Width (keep aspect)' }, { value: 'height', label: 'Height (keep aspect)' }, { value: 'fit', label: 'Fit inside width x height' }, { value: 'percent', label: 'Percentage' }]} />
              {(mode === 'width' || mode === 'fit') && <Field label="Width (px)"><input type="number" min={1} max={16000} value={bw} onChange={(e) => setBw(Math.max(1, Number(e.target.value) || 1))} className={inputCls} /></Field>}
              {(mode === 'height' || mode === 'fit') && <Field label="Height (px)"><input type="number" min={1} max={16000} value={bh} onChange={(e) => setBh(Math.max(1, Number(e.target.value) || 1))} className={inputCls} /></Field>}
              {mode === 'percent' && <Slider label="Scale" value={pct} min={5} max={400} onChange={setPct} unit="%" />}
              {mode !== 'percent' && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={noUp} onChange={(e) => setNoUp(e.target.checked)} /> Do not enlarge smaller images</label>}
              <Select label="Output format" value={fmt} onChange={setFmt} options={[{ value: 'keep', label: 'Keep original (PNG/JPG/WebP)' }, { value: 'png', label: 'PNG' }, { value: 'jpg', label: 'JPG' }, { value: 'webp', label: 'WebP' }]} />
              {fmt !== 'png' && <Slider label="Quality" value={Math.round(quality * 100)} min={30} max={100} onChange={(v) => setQuality(v / 100)} unit="%" />}
              <button type="button" onClick={run} disabled={busy} className={btnPrimary}>{busy ? 'Resizing...' : `Resize ${m.items.length} image(s)`}</button>
              <ErrorMsg error={error} />
            </>
          }
          preview={
            <Panel>
              {done.length === 0 ? <p className="text-sm text-zinc-500">Results appear here.</p> : (
                <>
                  <button type="button" className={btnPrimary} onClick={zipAll}><Package className="h-4 w-4" /> Download all (.zip)</button>
                  <ul className="divide-y divide-zinc-100 text-sm dark:divide-zinc-800" data-testid="batch-results">
                    {done.map((d) => (
                      <li key={d.name} className="flex items-center justify-between gap-3 py-2">
                        <span className="min-w-0 truncate">{d.name} <span className="text-xs text-zinc-500">({d.w} x {d.h}, {formatBytes(d.from)} to {formatBytes(d.blob.size)})</span></span>
                        <button type="button" className={btnGhost} onClick={() => downloadBlob(d.blob, d.name)}><Download className="h-3.5 w-3.5" /></button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Panel>
          }
        />
      )}
    </div>
  );
}

/* ---------------- Quick convert presets ---------------- */
export function QuickConvert({ from, to, extensions }: { from: string; to: OutFmt; extensions: string[] }) {
  const m = useMultiImages();
  const [quality, setQuality] = useState(0.92);
  const [bg, setBg] = useState('#ffffff');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneRaw, setDone] = useState<Done[]>([]);
  const done = doneRaw.length === m.items.length ? doneRaw : [];
  // convert automatically when files arrive or settings change
  useEffect(() => {
    if (m.items.length === 0) return;
    let live = true;
    (async () => {
      setBusy(true);
      setError(null);
      try {
        const used = new Set<string>();
        const out: Done[] = [];
        for (const it of m.items) {
          const { w, h } = imgSize(it.img);
          const c = makeCanvas(w, h);
          ctx2d(c).drawImage(it.img, 0, 0, w, h);
          const blob = await exportCanvas(c, to, quality, bg);
          out.push({ name: uniqueName(`${baseName(it.file.name)}.${to}`, used), blob, w, h, from: it.file.size });
        }
        if (live) setDone(out);
      } catch (e) {
        if (live) setError(e instanceof Error ? e.message : 'Conversion failed.');
      } finally {
        if (live) setBusy(false);
      }
    })();
    return () => { live = false; };
  }, [m.items, quality, bg, to]);
  const zipAll = async () => {
    const zip = new JSZip();
    done.forEach((d) => zip.file(d.name, d.blob));
    downloadBlob(await zip.generateAsync({ type: 'blob' }), `${to}-images.zip`);
  };
  const label = to === 'jpg' ? 'JPG' : to.toUpperCase();
  return (
    <div className="space-y-4">
      <FileDropzone accept={extensions.join(',') + ',image/*'} acceptedMimeTypes={['image/*']} acceptedExtensions={extensions} multiple onFiles={m.add} label={`Drop ${from} files to convert to ${label}`} compact={m.items.length > 0} />
      <ErrorMsg error={m.error ?? error} />
      {m.items.length > 0 && (
        <Panel>
          <div className="flex flex-wrap items-end gap-4">
            {to !== 'png' && <div className="w-48"><Slider label="Quality" value={Math.round(quality * 100)} min={30} max={100} onChange={(v) => setQuality(v / 100)} unit="%" /></div>}
            {to === 'jpg' && <div className="w-48"><ColorInput label="Transparent areas become" value={bg} onChange={setBg} /></div>}
            <button type="button" className={btnGhost} onClick={m.clear}>Clear</button>
            {done.length > 1 && <button type="button" className={btnPrimary} onClick={zipAll}><Package className="h-4 w-4" /> Download all (.zip)</button>}
          </div>
          {busy && <p className="text-xs text-zinc-500">Converting...</p>}
          <ul className="divide-y divide-zinc-100 text-sm dark:divide-zinc-800" data-testid="convert-results">
            {done.map((d, i) => (
              <li key={d.name} className="flex items-center gap-3 py-2">
                <img src={m.items[i]?.url} alt="" className="h-10 w-10 rounded object-cover" />
                <span className="min-w-0 flex-1 truncate">{d.name} <span className="text-xs text-zinc-500">({d.w} x {d.h}, {formatBytes(d.from)} to {formatBytes(d.blob.size)})</span></span>
                <button type="button" className={btnPrimary} onClick={() => downloadBlob(d.blob, d.name)}><Download className="h-4 w-4" /> Download</button>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}

