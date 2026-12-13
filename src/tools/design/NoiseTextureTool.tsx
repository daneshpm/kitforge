import { useEffect, useRef, useState } from 'react';
import { downloadBlob } from '../../utils/fileUtils';
import { ColorField, NumField, SelectField, Slider, btnCls, cardCls } from '../utilkit/kit';
import { hexToRgb } from './CssGenTool';

export function drawNoise(c: HTMLCanvasElement, size: number, intensity: number, kind: 'mono' | 'color', tint: string, base: string, seed: number) {
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return;
  const img = ctx.createImageData(size, size);
  let s = seed >>> 0 || 1;
  const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  const [br, bg, bb] = hexToRgb(base);
  const [tr, tg, tb] = hexToRgb(tint);
  for (let i = 0; i < img.data.length; i += 4) {
    if (kind === 'mono') {
      const n = rnd();
      const a = n * intensity;
      img.data[i] = br + (tr - br) * a; img.data[i + 1] = bg + (tg - bg) * a; img.data[i + 2] = bb + (tb - bb) * a;
    } else {
      img.data[i] = br + (rnd() - 0.5) * 255 * intensity; img.data[i + 1] = bg + (rnd() - 0.5) * 255 * intensity; img.data[i + 2] = bb + (rnd() - 0.5) * 255 * intensity;
    }
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

export default function NoiseTextureTool() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState(256);
  const [intensity, setIntensity] = useState(0.4);
  const [kind, setKind] = useState<'mono' | 'color'>('mono');
  const [base, setBase] = useState('#202020');
  const [tint, setTint] = useState('#ffffff');
  const [seed, setSeed] = useState(1);
  useEffect(() => { if (ref.current) drawNoise(ref.current, Math.max(16, Math.min(2048, size || 256)), intensity, kind, tint, base, seed); }, [size, intensity, kind, base, tint, seed]);
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className={`${cardCls} space-y-3`}>
        <NumField label="Size (px, tileable square)" value={size} onChange={setSize} min={16} max={2048} />
        <SelectField label="Type" value={kind} onChange={setKind} options={['mono', 'color']} />
        <Slider label="Intensity" value={intensity} onChange={setIntensity} min={0} max={1} step={0.01} />
        <ColorField label="Base color" value={base} onChange={setBase} />
        {kind === 'mono' && <ColorField label="Noise color" value={tint} onChange={setTint} />}
        <div className="flex gap-2">
          <NumField label="Seed" value={seed} onChange={(n) => setSeed(Number.isFinite(n) ? n : 1)} />
          <button type="button" className="mt-6 rounded-lg border border-zinc-300 px-3 text-sm dark:border-zinc-700" onClick={() => setSeed(Math.floor(Math.random() * 1e6) + 1)}>Randomize</button>
        </div>
        <button type="button" className={btnCls} onClick={() => ref.current?.toBlob((b) => b && downloadBlob(b, `noise-${ref.current?.width ?? size}.png`))}>Download PNG</button>
      </div>
      <div className={cardCls}>
        <canvas ref={ref} data-testid="noise-canvas" className="h-auto w-full max-w-md rounded-lg" style={{ imageRendering: 'pixelated' }} />
      </div>
    </div>
  );
}
