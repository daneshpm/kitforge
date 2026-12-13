import { useMemo, useState } from 'react';
import { CanvasDownload, CanvasView, ColorInput, Field, Select, SingleImageShell, Slider, Split, inputCls, useSingleImage } from './ui';
import type { LoadedImage } from './ui';
import { baseName, ctx2d, imgSize, makeCanvas, roundRectPath } from './lib';

/* ---------------- Border & frame ---------------- */
type BorderStyle = 'solid' | 'double' | 'polaroid' | 'shadow';

function BorderInner({ item }: { item: LoadedImage }) {
  const { w, h } = imgSize(item.img);
  const [style, setStyle] = useState<BorderStyle>('solid');
  const [bw, setBw] = useState(Math.max(8, Math.round(Math.min(w, h) * 0.04)));
  const [c1, setC1] = useState('#ffffff');
  const [c2, setC2] = useState('#4f46e5');
  const [radius, setRadius] = useState(0);
  const canvas = useMemo(() => {
    const b = bw;
    let top = b, bottom = b, left = b, right = b;
    if (style === 'polaroid') bottom = b * 3.5;
    if (style === 'double') { top = bottom = left = right = b * 1.6; }
    if (style === 'shadow') { top = bottom = left = right = b * 2; }
    const c = makeCanvas(w + left + right, h + top + bottom);
    const x = ctx2d(c);
    x.imageSmoothingQuality = 'high';
    if (style === 'shadow') {
      x.shadowColor = 'rgba(0,0,0,0.45)';
      x.shadowBlur = b * 1.2;
      x.shadowOffsetY = b * 0.4;
      x.fillStyle = c1;
      x.fillRect(left, top, w, h);
      x.shadowColor = 'transparent';
      x.drawImage(item.img, left, top, w, h);
      return c;
    }
    x.save();
    roundRectPath(x, 0, 0, c.width, c.height, radius);
    x.clip();
    x.fillStyle = c1;
    x.fillRect(0, 0, c.width, c.height);
    if (style === 'double') {
      x.strokeStyle = c2;
      x.lineWidth = b * 0.35;
      x.strokeRect(b * 0.4, b * 0.4, c.width - b * 0.8, c.height - b * 0.8);
      x.fillStyle = c2;
      x.fillRect(left - b * 0.35, top - b * 0.35, w + b * 0.7, h + b * 0.7);
    }
    x.drawImage(item.img, left, top, w, h);
    x.restore();
    return c;
  }, [item, w, h, style, bw, c1, c2, radius]);
  return (
    <Split
      controls={
        <>
          <Select label="Frame style" value={style} onChange={setStyle} options={[{ value: 'solid', label: 'Solid border' }, { value: 'double', label: 'Double border' }, { value: 'polaroid', label: 'Polaroid' }, { value: 'shadow', label: 'Floating with shadow' }]} />
          <Slider label="Border size" value={bw} min={2} max={Math.max(60, Math.round(Math.min(w, h) * 0.2))} onChange={setBw} unit="px" />
          <ColorInput label={style === 'shadow' ? 'Backing colour' : 'Border colour'} value={c1} onChange={setC1} />
          {style === 'double' && <ColorInput label="Accent colour" value={c2} onChange={setC2} />}
          {style !== 'shadow' && <Slider label="Outer corner radius" value={radius} min={0} max={Math.round(Math.min(w, h) / 3)} onChange={setRadius} unit="px" />}
        </>
      }
      preview={
        <>
          <CanvasView canvas={canvas} />
          <CanvasDownload getCanvas={() => canvas} name={`${baseName(item.file.name)}-framed`} formats={['png', 'jpg', 'webp']} flatten={c1} />
        </>
      }
    />
  );
}
export function BorderFrameTool() {
  const single = useSingleImage();
  return <SingleImageShell single={single}>{(item) => <BorderInner key={item.url} item={item} />}</SingleImageShell>;
}

/* ---------------- Rounded corners / circle crop ---------------- */
function ShapeInner({ item, circle }: { item: LoadedImage; circle: boolean }) {
  const { w, h } = imgSize(item.img);
  const [radiusPct, setRadiusPct] = useState(20);
  const [zoom, setZoom] = useState(1);
  const [offX, setOffX] = useState(0);
  const [offY, setOffY] = useState(0);
  const [ring, setRing] = useState(0);
  const [ringColor, setRingColor] = useState('#ffffff');
  const [bg, setBg] = useState('');
  const canvas = useMemo(() => {
    if (circle) {
      const side = Math.min(w, h);
      const size = Math.min(side, 2048);
      const c = makeCanvas(size, size);
      const x = ctx2d(c);
      x.imageSmoothingQuality = 'high';
      const sw = side / zoom;
      const maxX = (w - sw) / 2;
      const maxY = (h - sw) / 2;
      const sx = (w - sw) / 2 + (offX / 100) * maxX;
      const sy = (h - sw) / 2 + (offY / 100) * maxY;
      x.save();
      x.beginPath();
      x.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      x.clip();
      x.drawImage(item.img, sx, sy, sw, sw, 0, 0, size, size);
      x.restore();
      if (ring > 0) {
        const rw = (ring / 100) * size;
        x.strokeStyle = ringColor;
        x.lineWidth = rw * 2;
        x.beginPath();
        x.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        x.save();
        x.clip();
        x.stroke();
        x.restore();
      }
      return c;
    }
    const c = makeCanvas(w, h);
    const x = ctx2d(c);
    x.imageSmoothingQuality = 'high';
    const r = (radiusPct / 100) * (Math.min(w, h) / 2);
    x.save();
    roundRectPath(x, 0, 0, w, h, r);
    x.clip();
    if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
    x.drawImage(item.img, 0, 0, w, h);
    x.restore();
    return c;
  }, [item, circle, w, h, radiusPct, zoom, offX, offY, ring, ringColor, bg]);
  return (
    <Split
      controls={
        circle ? (
          <>
            <Slider label="Zoom" value={zoom} min={1} max={4} step={0.05} onChange={setZoom} unit="x" />
            <Slider label="Move horizontally" value={offX} min={-100} max={100} onChange={setOffX} />
            <Slider label="Move vertically" value={offY} min={-100} max={100} onChange={setOffY} />
            <Slider label="Ring width" value={ring} min={0} max={15} step={0.5} onChange={setRing} unit="%" />
            {ring > 0 && <ColorInput label="Ring colour" value={ringColor} onChange={setRingColor} />}
          </>
        ) : (
          <>
            <Slider label="Corner radius" value={radiusPct} min={0} max={100} onChange={setRadiusPct} unit="%" />
            <Field label="Background fill (leave empty for transparent)">
              <div className="flex gap-2">
                <input type="color" value={bg || '#ffffff'} onChange={(e) => setBg(e.target.value)} className="h-8 w-10 rounded border border-zinc-200" />
                <input value={bg} placeholder="transparent" onChange={(e) => setBg(e.target.value)} className={inputCls} />
              </div>
            </Field>
          </>
        )
      }
      preview={
        <>
          <CanvasView canvas={canvas} />
          <CanvasDownload getCanvas={() => canvas} name={`${baseName(item.file.name)}-${circle ? 'circle' : 'rounded'}`} formats={['png', 'webp']} />
        </>
      }
    />
  );
}
export function RoundedCornersTool() {
  const single = useSingleImage();
  return <SingleImageShell single={single}>{(item) => <ShapeInner key={item.url} item={item} circle={false} />}</SingleImageShell>;
}
export function CircleCropTool() {
  const single = useSingleImage();
  return <SingleImageShell single={single}>{(item) => <ShapeInner key={item.url} item={item} circle />}</SingleImageShell>;
}

/* ---------------- Screenshot studio ---------------- */
type FrameKind = 'none' | 'browser' | 'window' | 'phone';
type BgKind = 'gradient' | 'solid' | 'transparent';
const GRADIENTS: Record<string, [string, string]> = {
  Sunset: ['#f97316', '#db2777'], Ocean: ['#06b6d4', '#4f46e5'], Forest: ['#10b981', '#065f46'],
  Violet: ['#a855f7', '#4338ca'], Peach: ['#fdba74', '#f472b6'], Night: ['#0f172a', '#4c1d95'], Mint: ['#a7f3d0', '#67e8f9'],
};

function StudioInner({ item }: { item: LoadedImage }) {
  const [frame, setFrame] = useState<FrameKind>('browser');
  const [bgKind, setBgKind] = useState<BgKind>('gradient');
  const [grad, setGrad] = useState('Ocean');
  const [angle, setAngle] = useState(135);
  const [solid, setSolid] = useState('#e4e4e7');
  const [pad, setPad] = useState(80);
  const [radius, setRadius] = useState(16);
  const [shadow, setShadow] = useState(40);
  const [url, setUrl] = useState('example.com');
  const [dark, setDark] = useState(false);
  const canvas = useMemo(() => {
    const { w: iw, h: ih } = imgSize(item.img);
    const cw = Math.min(iw, 1600);
    const k = cw / iw;
    const ch = ih * k;
    const bar = frame === 'browser' ? Math.max(36, cw * 0.045) : frame === 'window' ? Math.max(30, cw * 0.035) : 0;
    const bezel = frame === 'phone' ? cw * 0.04 : 0;
    const fw = cw + bezel * 2;
    const fh = ch + bar + bezel * 2;
    const p = pad * (cw / 1000 > 1 ? cw / 1000 : 1);
    const W = fw + p * 2;
    const H = fh + p * 2;
    const c = makeCanvas(W, H);
    const x = ctx2d(c);
    x.imageSmoothingQuality = 'high';
    if (bgKind === 'solid') { x.fillStyle = solid; x.fillRect(0, 0, W, H); }
    else if (bgKind === 'gradient') {
      const [a, b] = GRADIENTS[grad];
      const rad = (angle * Math.PI) / 180;
      const dx = Math.sin(rad) * (W / 2);
      const dy = -Math.cos(rad) * (H / 2);
      const g = x.createLinearGradient(W / 2 - dx, H / 2 - dy, W / 2 + dx, H / 2 + dy);
      g.addColorStop(0, a);
      g.addColorStop(1, b);
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
    }
    const r = frame === 'phone' ? cw * 0.12 : radius * (cw / 1000 > 1 ? cw / 1000 : 1);
    const fx = p;
    const fy = p;
    const body = frame === 'phone' ? '#111827' : dark ? '#27272a' : '#f4f4f5';
    if (shadow > 0) {
      x.save();
      x.shadowColor = 'rgba(0,0,0,0.5)';
      x.shadowBlur = shadow * (cw / 1000 > 1 ? cw / 1000 : 1);
      x.shadowOffsetY = shadow * 0.35;
      x.fillStyle = body;
      roundRectPath(x, fx, fy, fw, fh, r);
      x.fill();
      x.restore();
    }
    x.save();
    roundRectPath(x, fx, fy, fw, fh, r);
    x.clip();
    x.fillStyle = body;
    x.fillRect(fx, fy, fw, fh);
    if (frame === 'browser' || frame === 'window') {
      const cy = fy + bar / 2;
      const dr = bar * 0.16;
      ['#ef4444', '#f59e0b', '#22c55e'].forEach((col, i) => { x.fillStyle = col; x.beginPath(); x.arc(fx + bar * 0.5 + i * dr * 3, cy, dr, 0, Math.PI * 2); x.fill(); });
      if (frame === 'browser') {
        const ux = fx + bar * 0.5 + dr * 11;
        const uw = fw - (ux - fx) - bar * 0.5;
        x.fillStyle = dark ? '#3f3f46' : '#e4e4e7';
        roundRectPath(x, ux, cy - bar * 0.28, uw, bar * 0.56, bar * 0.28);
        x.fill();
        x.fillStyle = dark ? '#d4d4d8' : '#52525b';
        x.font = `${bar * 0.32}px system-ui, sans-serif`;
        x.textBaseline = 'middle';
        x.textAlign = 'center';
        x.fillText(url, ux + uw / 2, cy + 1);
      }
    }
    const sx = fx + bezel;
    const sy = fy + bar + bezel;
    x.save();
    if (frame === 'phone') { roundRectPath(x, sx, sy, cw, ch, r - bezel); x.clip(); }
    x.drawImage(item.img, sx, sy, cw, ch);
    x.restore();
    if (frame === 'phone') {
      x.fillStyle = '#111827';
      roundRectPath(x, fx + fw / 2 - cw * 0.14, sy + cw * 0.02, cw * 0.28, cw * 0.05, cw * 0.025);
      x.fill();
    }
    x.restore();
    return c;
  }, [item, frame, bgKind, grad, angle, solid, pad, radius, shadow, url, dark]);
  return (
    <Split
      controls={
        <>
          <Select label="Device frame" value={frame} onChange={setFrame} options={[{ value: 'browser', label: 'Browser window' }, { value: 'window', label: 'App window' }, { value: 'phone', label: 'Phone' }, { value: 'none', label: 'No frame' }]} />
          {frame === 'browser' && <Field label="Address bar text"><input value={url} onChange={(e) => setUrl(e.target.value)} className={inputCls} /></Field>}
          {(frame === 'browser' || frame === 'window') && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} /> Dark window</label>}
          <Select label="Background" value={bgKind} onChange={setBgKind} options={[{ value: 'gradient', label: 'Gradient' }, { value: 'solid', label: 'Solid colour' }, { value: 'transparent', label: 'Transparent' }]} />
          {bgKind === 'gradient' && (
            <>
              <div className="flex flex-wrap gap-2">
                {Object.entries(GRADIENTS).map(([n, [a, b]]) => (
                  <button key={n} type="button" title={n} aria-label={n} onClick={() => setGrad(n)} className={`h-8 w-8 rounded-full ring-2 ${grad === n ? 'ring-indigo-600' : 'ring-transparent'}`} style={{ background: `linear-gradient(135deg, ${a}, ${b})` }} />
                ))}
              </div>
              <Slider label="Gradient angle" value={angle} min={0} max={360} onChange={setAngle} unit="deg" />
            </>
          )}
          {bgKind === 'solid' && <ColorInput label="Colour" value={solid} onChange={setSolid} />}
          <Slider label="Padding" value={pad} min={0} max={240} onChange={setPad} unit="px" />
          {frame !== 'phone' && <Slider label="Corner radius" value={radius} min={0} max={48} onChange={setRadius} unit="px" />}
          <Slider label="Shadow" value={shadow} min={0} max={120} onChange={setShadow} />
        </>
      }
      preview={
        <>
          <CanvasView canvas={canvas} />
          <CanvasDownload getCanvas={() => canvas} name={`${baseName(item.file.name)}-mockup`} formats={['png', 'jpg', 'webp']} flatten="#ffffff" />
        </>
      }
    />
  );
}
export function ScreenshotStudioTool() {
  const single = useSingleImage();
  return <SingleImageShell single={single} dropLabel="Drop a screenshot">{(item) => <StudioInner key={item.url} item={item} />}</SingleImageShell>;
}

