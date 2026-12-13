import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, FlipHorizontal2, FlipVertical2, RotateCcw, RotateCw } from 'lucide-react';
import { downloadBlob, formatBytes, readFileAsDataURL } from '../../../utils/fileUtils';
import { useCopy } from '../../developer/useCopy';
import { CanvasDownload, CanvasView, ErrorMsg, Field, Panel, SingleImageShell, Slider, Split, btnGhost, btnPrimary, inputCls, useSingleImage } from './ui';
import type { LoadedImage } from './ui';
import { baseName, ctx2d, gcd, imgSize, makeCanvas } from './lib';

/* ---------------- Rotate & flip ---------------- */
function RotateInner({ item }: { item: LoadedImage }) {
  const [angle, setAngle] = useState(0);
  const [fh, setFh] = useState(false);
  const [fv, setFv] = useState(false);
  const canvas = useMemo(() => {
    const { w, h } = imgSize(item.img);
    const rad = (angle * Math.PI) / 180;
    const ow = Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad));
    const oh = Math.abs(w * Math.sin(rad)) + Math.abs(h * Math.cos(rad));
    const c = makeCanvas(Math.round(ow * 1000) / 1000, Math.round(oh * 1000) / 1000);
    const x = ctx2d(c);
    x.translate(c.width / 2, c.height / 2);
    x.rotate(rad);
    x.scale(fh ? -1 : 1, fv ? -1 : 1);
    x.imageSmoothingQuality = 'high';
    x.drawImage(item.img, -w / 2, -h / 2, w, h);
    return c;
  }, [item, angle, fh, fv]);
  const norm = (a: number) => { let r = ((a + 180) % 360 + 360) % 360 - 180; if (r === -180) r = 180; return r; };
  return (
    <Split
      controls={
        <>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnGhost} onClick={() => setAngle(norm(angle - 90))}><RotateCcw className="h-3.5 w-3.5" /> 90 left</button>
            <button type="button" className={btnGhost} onClick={() => setAngle(norm(angle + 90))}><RotateCw className="h-3.5 w-3.5" /> 90 right</button>
            <button type="button" className={btnGhost} onClick={() => setAngle(norm(angle + 180))}>180</button>
            <button type="button" className={btnGhost} onClick={() => setFh(!fh)}><FlipHorizontal2 className="h-3.5 w-3.5" /> Flip horizontal</button>
            <button type="button" className={btnGhost} onClick={() => setFv(!fv)}><FlipVertical2 className="h-3.5 w-3.5" /> Flip vertical</button>
          </div>
          <Slider label="Angle" value={angle} min={-180} max={180} onChange={setAngle} unit="deg" />
          <button type="button" className={btnGhost} onClick={() => { setAngle(0); setFh(false); setFv(false); }}>Reset</button>
          <p className="text-xs text-zinc-500">Output: {canvas.width} x {canvas.height} px. Free angles keep the full image and leave transparent corners (PNG/WebP).</p>
        </>
      }
      preview={
        <>
          <CanvasView canvas={canvas} />
          <CanvasDownload getCanvas={() => canvas} name={`${baseName(item.file.name)}-rotated`} />
        </>
      }
    />
  );
}
export function RotateFlipTool() {
  const single = useSingleImage();
  return <SingleImageShell single={single}>{(item) => <RotateInner item={item} />}</SingleImageShell>;
}

/* ---------------- Image to Base64 ---------------- */
function OutBox({ label, value }: { label: string; value: string }) {
  const { copy, copied, failed } = useCopy();
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-xs font-medium text-zinc-500">{label}</span>
        <button type="button" className={btnGhost} onClick={() => copy(value)}>
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {copied ? 'Copied' : failed ? 'Copy failed' : 'Copy'}
        </button>
      </div>
      <textarea readOnly value={value} rows={4} className={`${inputCls} font-mono text-xs`} />
    </div>
  );
}

function Base64Inner({ item }: { item: LoadedImage }) {
  const [uri, setUri] = useState('');
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    readFileAsDataURL(item.file).then((u) => live && setUri(u)).catch((e) => live && setError(String(e)));
    return () => { live = false; };
  }, [item]);
  const raw = uri.split(',')[1] ?? '';
  return (
    <Panel>
      <ErrorMsg error={error} />
      <img src={item.url} alt="Source" className="max-h-40 rounded-lg border border-zinc-200 dark:border-zinc-700" />
      <p className="text-xs text-zinc-500">Base64 length: {raw.length.toLocaleString()} characters ({formatBytes(raw.length)}), about 33% larger than the file.</p>
      {uri && (
        <div className="space-y-3">
          <OutBox label="Data URI" value={uri} />
          <OutBox label="Raw Base64" value={raw} />
          <OutBox label="HTML img tag" value={`<img src="${uri}" alt="" />`} />
          <OutBox label="CSS background" value={`background-image: url("${uri}");`} />
        </div>
      )}
    </Panel>
  );
}

function Base64Decoder() {
  const [text, setText] = useState('');
  const [result, setResult] = useState<{ url: string; blob: Blob; ext: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);
  const decode = () => {
    setError(null);
    try {
      let s = text.trim();
      let mime = '';
      const m = /^data:([^;,]+)?(;base64)?,/i.exec(s);
      if (m) { mime = m[1] ?? ''; s = s.slice(m[0].length); }
      s = s.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
      const bin = atob(s);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      if (!mime) {
        if (bytes[0] === 0x89 && bytes[1] === 0x50) mime = 'image/png';
        else if (bytes[0] === 0xff && bytes[1] === 0xd8) mime = 'image/jpeg';
        else if (bytes[0] === 0x47 && bytes[1] === 0x49) mime = 'image/gif';
        else if (bytes[0] === 0x52 && bytes[1] === 0x49) mime = 'image/webp';
        else mime = 'image/png';
      }
      const blob = new Blob([bytes], { type: mime });
      setResult((old) => { if (old) URL.revokeObjectURL(old.url); return { url: URL.createObjectURL(blob), blob, ext: mime.split('/')[1]?.replace('jpeg', 'jpg').replace('svg+xml', 'svg') ?? 'png' }; });
    } catch {
      setResult(null);
      setError('That is not valid Base64.');
    }
  };
  return (
    <Panel>
      <h2 className="text-sm font-semibold">Base64 to image</h2>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} placeholder="Paste a data URI or raw Base64 here" className={`${inputCls} font-mono text-xs`} />
      <button type="button" onClick={decode} disabled={!text.trim()} className={btnPrimary}>Decode</button>
      <ErrorMsg error={error} />
      {result && (
        <div className="space-y-2">
          <img src={result.url} alt="Decoded" className="max-h-60 rounded-lg border border-zinc-200 dark:border-zinc-700" onError={() => setError('Decoded data is not a displayable image.')} />
          <button type="button" className={btnGhost} onClick={() => downloadBlob(result.blob, `decoded.${result.ext}`)}><Download className="h-3.5 w-3.5" /> Download</button>
        </div>
      )}
    </Panel>
  );
}

export function ImageToBase64Tool() {
  const single = useSingleImage();
  return (
    <div className="space-y-6">
      <SingleImageShell single={single}>{(item) => <Base64Inner item={item} />}</SingleImageShell>
      <Base64Decoder />
    </div>
  );
}

/* ---------------- Image info / DPI ---------------- */
interface Meta { dpiX?: number; dpiY?: number; source?: string; hasAlpha?: boolean }

async function readMeta(file: File): Promise<Meta> {
  const buf = new DataView(await file.slice(0, 262144).arrayBuffer());
  const u8 = new Uint8Array(buf.buffer);
  const meta: Meta = {};
  if (u8[0] === 0x89 && u8[1] === 0x50) {
    let o = 8;
    while (o + 8 < buf.byteLength) {
      const len = buf.getUint32(o);
      const type = String.fromCharCode(u8[o + 4], u8[o + 5], u8[o + 6], u8[o + 7]);
      if (type === 'IHDR') { const ct = u8[o + 8 + 9]; meta.hasAlpha = ct === 4 || ct === 6; }
      if (type === 'tRNS') meta.hasAlpha = true;
      if (type === 'pHYs' && u8[o + 16] === 1) {
        meta.dpiX = Math.round(buf.getUint32(o + 8) * 0.0254);
        meta.dpiY = Math.round(buf.getUint32(o + 12) * 0.0254);
        meta.source = 'PNG pHYs';
      }
      if (type === 'IDAT') break;
      o += 12 + len;
    }
  } else if (u8[0] === 0xff && u8[1] === 0xd8) {
    let o = 2;
    while (o + 4 < buf.byteLength && u8[o] === 0xff) {
      const marker = u8[o + 1];
      const len = buf.getUint16(o + 2);
      if (marker === 0xe0 && u8[o + 4] === 0x4a && !meta.dpiX) {
        const unit = u8[o + 11];
        const dx = buf.getUint16(o + 12);
        const dy = buf.getUint16(o + 14);
        if (unit === 1) { meta.dpiX = dx; meta.dpiY = dy; meta.source = 'JFIF'; }
        else if (unit === 2) { meta.dpiX = Math.round(dx * 2.54); meta.dpiY = Math.round(dy * 2.54); meta.source = 'JFIF'; }
      }
      if (marker === 0xe1 && u8[o + 4] === 0x45 && u8[o + 5] === 0x78) {
        const t = o + 10;
        const le = u8[t] === 0x49;
        const g16 = (p: number) => buf.getUint16(p, le);
        const g32 = (p: number) => buf.getUint32(p, le);
        const ifd = t + g32(t + 4);
        const n = g16(ifd);
        let rx: number | undefined, ry: number | undefined, unit = 2;
        for (let i = 0; i < n; i++) {
          const e = ifd + 2 + i * 12;
          if (e + 12 > buf.byteLength) break;
          const tag = g16(e);
          const rat = () => { const p = t + g32(e + 8); return g32(p) / (g32(p + 4) || 1); };
          if (tag === 0x011a) rx = rat();
          else if (tag === 0x011b) ry = rat();
          else if (tag === 0x0128) unit = g16(e + 8);
        }
        if (rx) {
          const k = unit === 3 ? 2.54 : 1;
          meta.dpiX = Math.round(rx * k);
          meta.dpiY = Math.round((ry ?? rx) * k);
          meta.source = 'EXIF';
        }
      }
      if (marker === 0xda) break;
      o += 2 + len;
    }
  }
  return meta;
}

function InfoInner({ item }: { item: LoadedImage }) {
  const { w, h } = imgSize(item.img);
  const [meta, setMeta] = useState<Meta>({});
  const [dpi, setDpi] = useState(300);
  useEffect(() => { let live = true; readMeta(item.file).then((m) => live && setMeta(m)).catch(() => undefined); return () => { live = false; }; }, [item]);
  const g = gcd(w, h) || 1;
  const rows: [string, string][] = [
    ['File name', item.file.name],
    ['File type', item.file.type || 'unknown'],
    ['File size', `${formatBytes(item.file.size)} (${item.file.size.toLocaleString()} bytes)`],
    ['Dimensions', `${w} x ${h} px`],
    ['Megapixels', ((w * h) / 1e6).toFixed(2) + ' MP'],
    ['Aspect ratio', `${w / g}:${h / g} (${(w / h).toFixed(3)})`],
    ['Orientation', w === h ? 'Square' : w > h ? 'Landscape' : 'Portrait'],
    ['Embedded DPI', meta.dpiX ? `${meta.dpiX} x ${meta.dpiY} (${meta.source})` : 'Not specified'],
    ['Alpha channel', meta.hasAlpha === undefined ? (item.file.type === 'image/png' || item.file.type === 'image/webp' || item.file.type === 'image/gif' ? 'Possible' : 'No') : meta.hasAlpha ? 'Yes' : 'No'],
  ];
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel>
        <img src={item.url} alt="Source" className="max-h-60 rounded-lg border border-zinc-200 dark:border-zinc-700" />
        <dl className="divide-y divide-zinc-100 text-sm dark:divide-zinc-800">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-1.5"><dt className="text-zinc-500">{k}</dt><dd className="break-all text-right font-medium">{v}</dd></div>
          ))}
        </dl>
      </Panel>
      <Panel>
        <h2 className="text-sm font-semibold">Print size</h2>
        <Field label="DPI"><input type="number" min={1} max={2400} value={dpi} onChange={(e) => setDpi(Math.max(1, Number(e.target.value) || 1))} className={inputCls} /></Field>
        <p className="text-sm">{(w / dpi).toFixed(2)} x {(h / dpi).toFixed(2)} in ({((w / dpi) * 2.54).toFixed(1)} x {((h / dpi) * 2.54).toFixed(1)} cm) at {dpi} DPI</p>
        <table className="w-full text-xs">
          <thead><tr className="text-left text-zinc-500"><th className="py-1">DPI</th><th>Inches</th><th>Centimetres</th></tr></thead>
          <tbody>
            {[72, 96, 150, 300, 600].map((d) => (
              <tr key={d} className="border-t border-zinc-100 dark:border-zinc-800"><td className="py-1">{d}</td><td>{(w / d).toFixed(2)} x {(h / d).toFixed(2)}</td><td>{((w / d) * 2.54).toFixed(1)} x {((h / d) * 2.54).toFixed(1)}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="text-xs text-zinc-500">Changing DPI does not alter pixels: it only decides how large the image prints.</p>
      </Panel>
    </div>
  );
}
export function ImageInfoTool() {
  const single = useSingleImage();
  return <SingleImageShell single={single}>{(item) => <InfoInner item={item} />}</SingleImageShell>;
}
