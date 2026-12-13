import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { FileDropzone } from '../../../components/ui/FileDropzone';
import { useStagedFiles } from '../../../hooks/useStagedFiles';
import { downloadBlob, formatBytes } from '../../../utils/fileUtils';
import { loadImageFromFile } from '../../../utils/imageUtils';
import { IMG_EXTS, IMG_MIMES, baseName, exportCanvas } from './lib';
import type { OutFmt } from './lib';

export const inputCls =
  'w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800';
export const btnPrimary =
  'inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50';
export const btnGhost =
  'inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800';
export const cardCls =
  'rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70';

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</span>
      <div className="mt-1">{children}</div>
      {hint && <span className="mt-0.5 block text-[11px] text-zinc-400">{hint}</span>}
    </label>
  );
}

export function Slider({
  label, value, onChange, min, max, step = 1, unit = '',
}: { label: string; value: number; onChange: (v: number) => void; min: number; max: number; step?: number; unit?: string }) {
  return (
    <Field label={`${label}: ${value}${unit}`}>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-indigo-600" />
    </Field>
  );
}

export function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <Field label={label}>
      <div className="flex items-center gap-2">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-8 w-10 cursor-pointer rounded border border-zinc-200 bg-transparent dark:border-zinc-700" />
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className={inputCls} />
      </div>
    </Field>
  );
}

export function Select<T extends string>({
  label, value, onChange, options,
}: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <Field label={label}>
      <select value={value} onChange={(e) => onChange(e.target.value as T)} className={inputCls}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Field>
  );
}

export function ErrorMsg({ error }: { error: string | null }) {
  return error ? <p role="alert" className="text-xs text-red-600 dark:text-red-400">{error}</p> : null;
}

export function ImageDrop({ onFiles, multiple = false, label = 'Drop an image here or click to browse' }: { onFiles: (f: File[]) => void; multiple?: boolean; label?: string }) {
  return (
    <FileDropzone accept="image/*,.avif,.ico" acceptedMimeTypes={IMG_MIMES} acceptedExtensions={IMG_EXTS} multiple={multiple} onFiles={onFiles} label={label} />
  );
}

export interface LoadedImage { file: File; img: HTMLImageElement; url: string }

/** Single-image state with staged-file hand-off and URL cleanup. */
export function useSingleImage() {
  const [item, setItem] = useState<LoadedImage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const urlRef = useRef<string | null>(null);
  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);
  const load = useCallback(async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    try {
      const { img, url } = await loadImageFromFile(f);
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = url;
      setError(null);
      setItem({ file: f, img, url });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load image.');
    }
  }, []);
  const reset = useCallback(() => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setItem(null);
    setError(null);
  }, []);
  useStagedFiles(load);
  return { item, error, load, reset };
}

/** Wrapper: dropzone until an image is loaded, then children(item). */
export function SingleImageShell({
  single, children, dropLabel,
}: { single: ReturnType<typeof useSingleImage>; children: (item: LoadedImage) => ReactNode; dropLabel?: string }) {
  const { item, error, load, reset } = single;
  if (!item) {
    return (
      <div className="space-y-3">
        <ImageDrop onFiles={load} label={dropLabel} />
        <ErrorMsg error={error} />
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
        <span>
          {item.file.name} - {item.img.naturalWidth || '?'} x {item.img.naturalHeight || '?'} px - {formatBytes(item.file.size)}
        </span>
        <button type="button" onClick={reset} className={btnGhost}><RotateCcw className="h-3.5 w-3.5" /> Change image</button>
      </div>
      <ErrorMsg error={error} />
      {children(item)}
    </div>
  );
}

/** Displays a canvas (kept at native resolution, scaled by CSS). */
export function CanvasView({ canvas, className = '', checker = true }: { canvas: HTMLCanvasElement | null; className?: string; checker?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !canvas) return;
    el.width = canvas.width;
    el.height = canvas.height;
    el.getContext('2d')?.drawImage(canvas, 0, 0);
  }, [canvas]);
  return (
    <div className={`flex min-h-[240px] items-center justify-center rounded-xl border border-zinc-200 p-3 dark:border-zinc-800 ${checker ? 'bg-[conic-gradient(#e4e4e7_25%,#fff_0_50%,#e4e4e7_0_75%,#fff_0)] bg-[length:16px_16px] dark:bg-[conic-gradient(#27272a_25%,#18181b_0_50%,#27272a_0_75%,#18181b_0)]' : 'bg-zinc-100 dark:bg-zinc-900'} ${className}`}>
      {canvas ? <canvas ref={ref} className="max-h-[480px] max-w-full rounded object-contain shadow-xs" style={{ width: 'auto', height: 'auto' }} /> : <span className="text-xs text-zinc-400">Nothing to preview</span>}
    </div>
  );
}

/** Download bar for a canvas output. */
export function CanvasDownload({
  getCanvas, name, formats = ['png', 'jpg', 'webp'], flatten, disabled,
}: { getCanvas: () => HTMLCanvasElement | null; name: string; formats?: OutFmt[]; flatten?: string; disabled?: boolean }) {
  const [fmt, setFmt] = useState<OutFmt>(formats[0]);
  const [quality, setQuality] = useState(0.92);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const go = async () => {
    const c = getCanvas();
    if (!c) return;
    setBusy(true);
    setError(null);
    try {
      const b = await exportCanvas(c, fmt, quality, flatten);
      downloadBlob(b, `${baseName(name)}.${fmt}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Export failed.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-28">
          <Select label="Format" value={fmt} onChange={setFmt} options={formats.map((f) => ({ value: f, label: f.toUpperCase() }))} />
        </div>
        {fmt !== 'png' && (
          <div className="w-40"><Slider label="Quality" value={Math.round(quality * 100)} min={30} max={100} onChange={(v) => setQuality(v / 100)} unit="%" /></div>
        )}
        <button type="button" onClick={go} disabled={disabled || busy} className={btnPrimary}>
          <Download className="h-4 w-4" /> {busy ? 'Exporting...' : 'Download'}
        </button>
      </div>
      <ErrorMsg error={error} />
    </div>
  );
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`${cardCls} space-y-4 ${className}`}>{children}</div>;
}

export function Split({ controls, preview }: { controls: ReactNode; preview: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Panel>{controls}</Panel>
      <div className="space-y-4 lg:col-span-2">{preview}</div>
    </div>
  );
}
