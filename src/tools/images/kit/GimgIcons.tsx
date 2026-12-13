import { useMemo, useState } from "react";
import JSZip from 'jszip';
import { Download } from 'lucide-react';
import { downloadBlob } from '../../../utils/fileUtils';
import { ColorInput, ErrorMsg, Field, ImageDrop, Panel, Select, SingleImageShell, Slider, Split, btnPrimary, inputCls, useSingleImage } from './ui';
import type { LoadedImage } from './ui';
import { baseName, ctx2d, encodeIco, exportCanvas, imgSize, makeCanvas, roundRectPath, scaleTo } from './lib';

type Fit = 'cover' | 'contain';

function squareFromImage(img: HTMLImageElement, size: number, fit: Fit, bg: string | null): HTMLCanvasElement {
  const { w, h } = imgSize(img);
  const k = fit === 'cover' ? Math.max(size / w, size / h) : Math.min(size / w, size / h);
  const dw = w * k;
  const dh = h * k;
  const scaled = scaleTo(img, w, h, dw, dh);
  const c = makeCanvas(size, size);
  const x = ctx2d(c);
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, size, size); }
  x.drawImage(scaled, (size - dw) / 2, (size - dh) / 2, dw, dh);
  return c;
}

/* ---------------- Image to ICO ---------------- */
const ICO_SIZES = [16, 24, 32, 48, 64, 128, 256];

function IcoInner({ item }: { item: LoadedImage }) {
  const [sizes, setSizes] = useState<number[]>([16, 32, 48, 256]);
  const [fit, setFit] = useState<Fit>('contain');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toggle = (s: number) => setSizes((cur) => (cur.includes(s) ? cur.filter((v) => v !== s) : [...cur, s].sort((a, b) => a - b)));
  const go = async () => {
    setBusy(true);
    setError(null);
    try {
      const pngs = [];
      for (const size of sizes) pngs.push({ size, blob: await exportCanvas(squareFromImage(item.img, size, fit, null), 'png') });
      downloadBlob(await encodeIco(pngs), `${baseName(item.file.name)}.ico`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'ICO export failed.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Split
      controls={
        <>
          <Field label="Icon sizes (px)">
            <div className="flex flex-wrap gap-2">
              {ICO_SIZES.map((s) => (
                <label key={s} className="flex items-center gap-1 text-sm"><input type="checkbox" checked={sizes.includes(s)} onChange={() => toggle(s)} /> {s}</label>
              ))}
            </div>
          </Field>
          <Select label="Fit to square" value={fit} onChange={setFit} options={[{ value: 'contain', label: 'Contain (keep whole image)' }, { value: 'cover', label: 'Cover (crop to square)' }]} />
          <button type="button" onClick={go} disabled={busy || sizes.length === 0} className={btnPrimary}><Download className="h-4 w-4" /> {busy ? 'Building...' : 'Download .ico'}</button>
          <ErrorMsg error={error} />
        </>
      }
      preview={
        <div className="flex flex-wrap items-end gap-4 rounded-xl border border-zinc-200 bg-zinc-100 p-4 dark:border-zinc-800 dark:bg-zinc-900">
          {sizes.map((s) => <IconPreview key={s} img={item.img} size={s} fit={fit} />)}
          {sizes.length === 0 && <span className="text-xs text-zinc-400">Select at least one size.</span>}
        </div>
      }
    />
  );
}

function IconPreview({ img, size, fit }: { img: HTMLImageElement; size: number; fit: Fit }) {
  const url = useMemo(() => squareFromImage(img, size, fit, null).toDataURL(), [img, size, fit]);
  return (
    <div className="text-center"><img src={url} width={Math.min(size, 128)} height={Math.min(size, 128)} alt={`${size}px`} className="rounded" /><div className="mt-1 text-[11px] text-zinc-500">{size}px</div></div>
  );
}

export function ImageToIcoTool() {
  const single = useSingleImage();
  return <SingleImageShell single={single}>{(item) => <IcoInner item={item} />}</SingleImageShell>;
}

/* ---------------- Favicon generator ---------------- */
const FAV_SIZES: { size: number; name: string }[] = [
  { size: 16, name: 'favicon-16x16.png' },
  { size: 32, name: 'favicon-32x32.png' },
  { size: 48, name: 'favicon-48x48.png' },
  { size: 180, name: 'apple-touch-icon.png' },
  { size: 192, name: 'android-chrome-192x192.png' },
  { size: 512, name: 'android-chrome-512x512.png' },
];

type Shape = 'square' | 'rounded' | 'circle';

export function FaviconGeneratorTool() {
  const single = useSingleImage();
  const [mode, setMode] = useState<'image' | 'text'>('text');
  const [text, setText] = useState('K');
  const [bg, setBg] = useState('#4f46e5');
  const [fg, setFg] = useState('#ffffff');
  const [shape, setShape] = useState<Shape>('rounded');
  const [fit, setFit] = useState<Fit>('contain');
  const [fontScale, setFontScale] = useState(62);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);


  const render = (size: number): HTMLCanvasElement => {
    if (mode === 'image' && single.item) return squareFromImage(single.item.img, size, fit, null);
    const c = makeCanvas(size, size);
    const x = ctx2d(c);
    x.fillStyle = bg;
    if (shape === 'circle') { x.beginPath(); x.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2); x.fill(); }
    else if (shape === 'rounded') { roundRectPath(x, 0, 0, size, size, size * 0.22); x.fill(); }
    else x.fillRect(0, 0, size, size);
    x.fillStyle = fg;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    const t = (text || ' ').slice(0, 3);
    x.font = `700 ${size * (fontScale / 100)}px system-ui, "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
    x.fillText(t, size / 2, size / 2 + size * 0.04);
    return c;
  };

  const previews = useMemo(
    () => [16, 32, 64, 128].map((s) => ({ s, url: render(s).toDataURL() })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mode, single.item, text, bg, fg, shape, fit, fontScale]
  );

  const go = async () => {
    if (mode === 'image' && !single.item) { setError('Choose an image first.'); return; }
    setBusy(true);
    setError(null);
    try {
      const zip = new JSZip();
      const blobs: Record<number, Blob> = {};
      for (const f of FAV_SIZES) { blobs[f.size] = await exportCanvas(render(f.size), 'png'); zip.file(f.name, blobs[f.size]); }
      zip.file('favicon.ico', await encodeIco([16, 32, 48].map((s) => ({ size: s, blob: blobs[s] }))));
      zip.file('site.webmanifest', JSON.stringify({ name: '', short_name: '', icons: [{ src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' }, { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' }], theme_color: '#ffffff', background_color: '#ffffff', display: 'standalone' }, null, 2));
      zip.file('README-snippet.html', [
        '<link rel="icon" href="/favicon.ico" sizes="any">',
        '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">',
        '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">',
        '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
        '<link rel="manifest" href="/site.webmanifest">',
      ].join('\n'));
      downloadBlob(await zip.generateAsync({ type: 'blob' }), 'favicons.zip');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Favicon export failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Split
      controls={
        <>
          <Select label="Source" value={mode} onChange={setMode} options={[{ value: 'text', label: 'Letter / emoji' }, { value: 'image', label: 'Image' }]} />
          {mode === 'text' ? (
            <>
              <Field label="Text or emoji (max 3 characters)"><input value={text} maxLength={6} onChange={(e) => setText(e.target.value)} className={inputCls} /></Field>
              <ColorInput label="Background" value={bg} onChange={setBg} />
              <ColorInput label="Text colour" value={fg} onChange={setFg} />
              <Select label="Shape" value={shape} onChange={setShape} options={[{ value: 'square', label: 'Square' }, { value: 'rounded', label: 'Rounded' }, { value: 'circle', label: 'Circle' }]} />
              <Slider label="Text size" value={fontScale} min={30} max={90} onChange={setFontScale} unit="%" />
            </>
          ) : single.item ? (
            <>
              <p className="text-xs text-zinc-500">{single.item.file.name}</p>
              <Select label="Fit" value={fit} onChange={setFit} options={[{ value: 'contain', label: 'Contain' }, { value: 'cover', label: 'Cover (crop)' }]} />
              <button type="button" onClick={single.reset} className="text-xs text-indigo-600 underline">Remove image</button>
            </>
          ) : (
            <ImageDrop onFiles={(f) => { setMode("image"); void single.load(f); }} label="Drop a logo or image" />
          )}
          <button type="button" onClick={go} disabled={busy} className={btnPrimary}><Download className="h-4 w-4" /> {busy ? 'Building...' : 'Download favicon pack (.zip)'}</button>
          <ErrorMsg error={error ?? single.error} />
          <p className="text-xs text-zinc-500">Pack: favicon.ico (16/32/48), 16/32/48 PNG, apple-touch-icon 180, Android 192/512, web manifest and HTML snippet.</p>
        </>
      }
      preview={
        <Panel>
          <div className="flex flex-wrap items-end gap-6">
            {previews.map((p) => <div key={p.s} className="text-center"><img src={p.url} width={p.s} height={p.s} alt={`${p.s}px`} style={{ imageRendering: 'pixelated' }} /><div className="mt-1 text-[11px] text-zinc-500">{p.s}px</div></div>)}
          </div>
        </Panel>
      }
    />
  );
}
