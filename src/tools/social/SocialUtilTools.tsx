import { useEffect, useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob } from '../../utils/fileUtils';
import { ColorField, CopyBtn, ErrorMsg, Field, SelectField, Slider, Stat, btn2Cls, btnCls, cardCls, inputCls } from '../utilkit/kit';

export const SOCIAL_PRESETS: Record<string, [number, number]> = {
  'Instagram post (square) 1080x1080': [1080, 1080],
  'Instagram portrait 1080x1350': [1080, 1350],
  'Instagram story / reel 1080x1920': [1080, 1920],
  'X (Twitter) post 1600x900': [1600, 900],
  'X (Twitter) header 1500x500': [1500, 500],
  'LinkedIn post 1200x627': [1200, 627],
  'LinkedIn banner 1584x396': [1584, 396],
  'Facebook post 1200x630': [1200, 630],
  'Facebook cover 820x312': [820, 312],
  'YouTube thumbnail 1280x720': [1280, 720],
  'YouTube channel banner 2560x1440': [2560, 1440],
  'Open Graph / link preview 1200x630': [1200, 630],
  'Profile picture 400x400': [400, 400],
  'Pinterest pin 1000x1500': [1000, 1500],
};
const GROUPS: Record<string, string[]> = {
  all: Object.keys(SOCIAL_PRESETS),
  instagram: Object.keys(SOCIAL_PRESETS).filter((k) => k.startsWith('Instagram')),
  youtube: Object.keys(SOCIAL_PRESETS).filter((k) => k.startsWith('YouTube')),
  og: ['Open Graph / link preview 1200x630', 'Facebook post 1200x630', 'LinkedIn post 1200x627'],
  x: Object.keys(SOCIAL_PRESETS).filter((k) => k.startsWith('X ')),
  linkedin: Object.keys(SOCIAL_PRESETS).filter((k) => k.startsWith('LinkedIn')),
  profile: ['Profile picture 400x400'],
};

export function drawFit(ctx: CanvasRenderingContext2D, img: CanvasImageSource & { width?: number; height?: number }, w: number, h: number, fit: 'cover' | 'contain' | 'stretch', fx: number, fy: number, bg: string) {
  const iw = (img as HTMLImageElement).naturalWidth || (img.width as number);
  const ih = (img as HTMLImageElement).naturalHeight || (img.height as number);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  if (fit === 'stretch') { ctx.drawImage(img, 0, 0, w, h); return; }
  const s = fit === 'cover' ? Math.max(w / iw, h / ih) : Math.min(w / iw, h / ih);
  const dw = iw * s, dh = ih * s;
  ctx.drawImage(img, (w - dw) * fx, (h - dh) * fy, dw, dh);
}

export function SocialImageResizer({ group = 'all' }: { group?: string }) {
  const options = GROUPS[group] ?? GROUPS.all;
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [name, setName] = useState('image');
  const [preset, setPreset] = useState(options[0]);
  const [fit, setFit] = useState<'cover' | 'contain' | 'stretch'>('cover');
  const [fx, setFx] = useState(0.5);
  const [fy, setFy] = useState(0.5);
  const [bg, setBg] = useState('#ffffff');
  const [fmt, setFmt] = useState<'png' | 'jpeg'>('png');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const cv = useRef<HTMLCanvasElement>(null);
  const url = useRef<string | null>(null);
  const [w, h] = SOCIAL_PRESETS[preset];

  const load = (fs: File[]) => {
    const f = fs[0];
    if (!f) return;
    setErr(null);
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = URL.createObjectURL(f);
    const im = new Image();
    im.onload = () => { setImg(im); setName(f.name.replace(/\.[^.]+$/, '')); };
    im.onerror = () => setErr('Could not decode that image.');
    im.src = url.current;
  };
  useStagedFiles(load);
  useEffect(() => () => { if (url.current) URL.revokeObjectURL(url.current); }, []);
  useEffect(() => {
    const c = cv.current;
    if (!c || !img) return;
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    if (ctx) drawFit(ctx, img, w, h, fit, fx, fy, bg);
  }, [img, w, h, fit, fx, fy, bg]);

  const mime = fmt === 'png' ? 'image/png' : 'image/jpeg';
  const render = (pw: number, ph: number) =>
    new Promise<Blob>((res, rej) => {
      const c = document.createElement('canvas');
      c.width = pw; c.height = ph;
      const ctx = c.getContext('2d');
      if (!ctx || !img) return rej(new Error('Canvas unavailable'));
      drawFit(ctx, img, pw, ph, fit, fx, fy, bg);
      c.toBlob((b) => (b ? res(b) : rej(new Error('Export failed'))), mime, 0.92);
    });
  const one = async () => {
    setBusy(true);
    try { downloadBlob(await render(w, h), `${name}-${w}x${h}.${fmt === 'png' ? 'png' : 'jpg'}`); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  const all = async () => {
    setBusy(true);
    try {
      const z = new JSZip();
      for (const k of options) { const [pw, ph] = SOCIAL_PRESETS[k]; z.file(`${name}-${k.replace(/[^\w]+/g, '-').toLowerCase()}.${fmt === 'png' ? 'png' : 'jpg'}`, await render(pw, ph)); }
      downloadBlob(await z.generateAsync({ type: 'blob' }), `${name}-social-sizes.zip`);
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <FileDropzone onFiles={load} accept="image/*" acceptedMimeTypes={['image/*']} label="Drop an image to resize for social media" />
      <ErrorMsg msg={err} />
      {img && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className={`${cardCls} space-y-3`}>
            {options.length > 1 && <SelectField label="Size preset" value={preset} onChange={setPreset} options={options} />}
            <div className="grid grid-cols-2 gap-3">
              <SelectField label="Fit" value={fit} onChange={setFit} options={['cover', 'contain', 'stretch'] as const} />
              <SelectField label="Format" value={fmt} onChange={setFmt} options={['png', 'jpeg'] as const} />
            </div>
            {fit === 'cover' && <><Slider label="Focus horizontal" value={fx} onChange={setFx} min={0} max={1} step={0.01} /><Slider label="Focus vertical" value={fy} onChange={setFy} min={0} max={1} step={0.01} /></>}
            {fit === 'contain' && <ColorField label="Background" value={bg} onChange={setBg} />}
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btnCls} disabled={busy} onClick={one}>Download {w}x{h}</button>
              {options.length > 1 && <button type="button" className={btn2Cls} disabled={busy} onClick={all}>All sizes as ZIP</button>}
            </div>
          </div>
          <div className={cardCls}><canvas ref={cv} data-testid="social-canvas" className="max-h-96 w-full rounded-lg object-contain" style={{ aspectRatio: `${w}/${h}` }} /></div>
        </div>
      )}
    </div>
  );
}

// ---------------- Thread splitter ----------------
export function splitThread(text: string, limit: number, numbering: boolean): string[] {
  const clean = text.replace(/\r\n/g, '\n').trim();
  if (!clean) return [];
  const build = (reserve: number) => {
    const max = limit - reserve;
    if (max < 10) return [];
    const parts: string[] = [];
    let cur = '';
    const push = () => { if (cur.trim()) parts.push(cur.trim()); cur = ''; };
    const units = clean.split(/(?<=[.!?])\s+|\n+/).filter(Boolean);
    for (const u of units) {
      if (u.length > max) {
        push();
        let rest = u;
        while (rest.length > max) {
          let cut = rest.lastIndexOf(' ', max);
          if (cut < max * 0.5) cut = max;
          parts.push(rest.slice(0, cut).trim());
          rest = rest.slice(cut).trim();
        }
        cur = rest;
        continue;
      }
      if (cur && (cur + ' ' + u).length > max) push();
      cur = cur ? `${cur} ${u}` : u;
    }
    push();
    return parts;
  };
  if (!numbering) return build(0);
  const suffixLen = (n: number) => String(n).length * 2 + 2;
  const numbered = (p: string[]) => p.map((x, k) => `${x} ${k + 1}/${p.length}`);
  let n = build(0).length;
  for (let i = 0; i < 6; i++) {
    const p = build(suffixLen(n));
    if (p.length === 0) return [];
    if (String(p.length).length <= String(n).length) return numbered(p);
    n = p.length;
  }
  return numbered(build(suffixLen(n)));
}

export function ThreadSplitter() {
  const [text, setText] = useState('This is a long post that needs to be split into a thread. '.repeat(12));
  const [limit, setLimit] = useState('280');
  const [num, setNum] = useState(true);
  const lim = Number(limit);
  const parts = useMemo(() => splitThread(text, lim, num), [text, lim, num]);
  return (
    <div className="space-y-4">
      <div className={`${cardCls} space-y-3`}>
        <Field label="Long text"><textarea className={`${inputCls} h-40`} value={text} onChange={(e) => setText(e.target.value)} data-testid="thread-in" /></Field>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-56"><SelectField label="Platform limit" value={limit} onChange={setLimit} options={[{ value: '280', label: 'X / Twitter (280)' }, { value: '300', label: 'Bluesky (300)' }, { value: '500', label: 'Mastodon (500)' }, { value: '1000', label: 'Threads-style (1000)' }, { value: '3000', label: 'LinkedIn (3000)' }]} /></div>
          <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={num} onChange={(e) => setNum(e.target.checked)} />Number posts (1/n)</label>
          <CopyBtn text={parts.join('\n\n')} label="Copy all" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3"><Stat label="Posts" value={parts.length} /><Stat label="Characters" value={text.length} /></div>
      {parts.map((p, i) => (
        <div key={i} className={`${cardCls} flex items-start justify-between gap-3`} data-testid="thread-part">
          <div><div className="whitespace-pre-wrap text-sm">{p}</div><div className="mt-1 text-xs text-zinc-500">{p.length}/{lim}</div></div>
          <CopyBtn text={p} />
        </div>
      ))}
    </div>
  );
}

// ---------------- Line break formatter ----------------
export type LbMode = 'remove' | 'spaces' | 'paragraphs' | 'double' | 'br' | 'trim' | 'crlf' | 'comma';
export function formatLineBreaks(t: string, mode: LbMode): string {
  const s = t.replace(/\r\n?/g, '\n');
  switch (mode) {
    case 'remove': return s.replace(/\n+/g, '');
    case 'spaces': return s.replace(/\s*\n\s*/g, ' ').trim();
    case 'paragraphs': return s.split(/\n{2,}/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean).join('\n\n');
    case 'double': return s.replace(/\n+/g, '\n\n');
    case 'br': return s.replace(/\n/g, '<br>\n');
    case 'trim': return s.split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
    case 'crlf': return s.replace(/\n/g, '\r\n');
    default: return s.split('\n').map((l) => l.trim()).filter(Boolean).join(', ');
  }
}
const LB_LABELS: { value: LbMode; label: string }[] = [
  { value: 'spaces', label: 'Replace line breaks with spaces' },
  { value: 'remove', label: 'Remove all line breaks' },
  { value: 'paragraphs', label: 'Keep paragraphs, join wrapped lines' },
  { value: 'double', label: 'Double-space (blank line between lines)' },
  { value: 'trim', label: 'Remove empty lines and trim' },
  { value: 'comma', label: 'Join lines with commas' },
  { value: 'br', label: 'Convert to HTML <br>' },
  { value: 'crlf', label: 'Convert to Windows (CRLF)' },
];
export function LineBreakFormatter() {
  const [text, setText] = useState('Line one\nLine two\n\nNew paragraph\nstill the same paragraph');
  const [mode, setMode] = useState<LbMode>('spaces');
  const out = formatLineBreaks(text, mode);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className={`${cardCls} space-y-3`}>
        <SelectField label="Operation" value={mode} onChange={setMode} options={LB_LABELS} />
        <textarea aria-label="Input text" className={`${inputCls} h-64`} value={text} onChange={(e) => setText(e.target.value)} data-testid="lb-in" />
      </div>
      <div className={`${cardCls} space-y-2`}>
        <div className="flex justify-between"><span className="text-sm font-medium">Result</span><CopyBtn text={out} /></div>
        <pre className="h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-zinc-100 p-3 text-sm dark:bg-zinc-950" data-testid="lb-out">{out}</pre>
        <Stat label="Characters" value={out.length} />
      </div>
    </div>
  );
}
