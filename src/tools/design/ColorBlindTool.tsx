import { useEffect, useRef, useState } from 'react';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob } from '../../utils/fileUtils';
import { ErrorMsg, SelectField, btn2Cls, cardCls } from '../utilkit/kit';

type M = number[][];
export const CB_MATRICES: Record<string, M> = {
  'Protanopia (no red)': [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  'Deuteranopia (no green)': [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  'Tritanopia (no blue)': [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
  'Achromatopsia (no color)': [[0.2126, 0.7152, 0.0722], [0.2126, 0.7152, 0.0722], [0.2126, 0.7152, 0.0722]],
};
const toLin = (v: number) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const toSrgb = (c: number) => { const v = Math.max(0, Math.min(1, c)); return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)); };

export function simulate(data: Uint8ClampedArray, m: M) {
  const lut = new Float32Array(256).map((_, i) => toLin(i));
  for (let i = 0; i < data.length; i += 4) {
    const r = lut[data[i]], g = lut[data[i + 1]], b = lut[data[i + 2]];
    data[i] = toSrgb(m[0][0] * r + m[0][1] * g + m[0][2] * b);
    data[i + 1] = toSrgb(m[1][0] * r + m[1][1] * g + m[1][2] * b);
    data[i + 2] = toSrgb(m[2][0] * r + m[2][1] * g + m[2][2] * b);
  }
}

export default function ColorBlindTool() {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [name, setName] = useState('image');
  const [kind, setKind] = useState(Object.keys(CB_MATRICES)[0]);
  const [err, setErr] = useState<string | null>(null);
  const out = useRef<HTMLCanvasElement>(null);
  const urlRef = useRef<string | null>(null);

  const load = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setErr(null);
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const url = URL.createObjectURL(f);
    urlRef.current = url;
    const im = new Image();
    im.onload = () => { setImg(im); setName(f.name.replace(/\.[^.]+$/, '')); };
    im.onerror = () => setErr('Could not decode that image.');
    im.src = url;
  };
  useStagedFiles(load);
  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);

  useEffect(() => {
    const c = out.current;
    if (!c || !img) return;
    const scale = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight));
    c.width = Math.max(1, Math.round(img.naturalWidth * scale));
    c.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const d = ctx.getImageData(0, 0, c.width, c.height);
    simulate(d.data, CB_MATRICES[kind]);
    ctx.putImageData(d, 0, 0);
  }, [img, kind]);

  return (
    <div className="space-y-4">
      <FileDropzone onFiles={load} accept="image/*" acceptedMimeTypes={['image/*']} label="Drop an image to simulate color blindness" />
      <ErrorMsg msg={err} />
      {img && (
        <>
          <div className={`${cardCls} flex flex-wrap items-end gap-3`}>
            <div className="min-w-60"><SelectField label="Condition" value={kind} onChange={setKind} options={Object.keys(CB_MATRICES)} /></div>
            <button type="button" className={btn2Cls} onClick={() => out.current?.toBlob((b) => b && downloadBlob(b, `${name}-${kind.split(' ')[0].toLowerCase()}.png`))}>Download PNG</button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div><div className="mb-1 text-xs text-zinc-500">Original</div><img src={img.src} alt="Original" className="max-h-96 w-full rounded-lg object-contain" /></div>
            <div><div className="mb-1 text-xs text-zinc-500">Simulated</div><canvas ref={out} data-testid="cb-out" className="max-h-96 w-full rounded-lg object-contain" /></div>
          </div>
        </>
      )}
    </div>
  );
}
