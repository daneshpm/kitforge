import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolDefinition } from '../../types/tool';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, formatBytes } from '../../utils/fileUtils';
import { decodeFile, durationOf, encodeGif, encodeWav, fmtTime, stemName } from './mediaLib';

export type VideoMode = 'metadata' | 'thumbnails' | 'gif' | 'trim' | 'mute' | 'speed' | 'rotate' | 'extract-audio';
const inp = 'w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm';
const btn = 'inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50';
const reencode: VideoMode[] = ['trim', 'mute', 'speed', 'rotate'];

const seek = (v: HTMLVideoElement, t: number) =>
  new Promise<void>((res, rej) => {
    const ok = () => { v.removeEventListener('error', bad); res(); };
    const bad = () => { v.removeEventListener('seeked', ok); rej(new Error('Seek failed')); };
    v.addEventListener('seeked', ok, { once: true });
    v.addEventListener('error', bad, { once: true });
    v.currentTime = t;
  });

export default function VideoToolsTool({ tool, mode }: { tool: ToolDefinition; mode: VideoMode }) {
  const [file, setFile] = useState<File | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [meta, setMeta] = useState<{ w: number; h: number; d: number } | null>(null);
  const [extra, setExtra] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [o, setO] = useState({ start: 0, end: 0, count: 8, fps: 10, width: 320, speed: 2, rot: 90, flip: 'none', gifStart: 0, gifDur: 3 });
  const [out, setOut] = useState<{ blob: Blob; url: string; name: string; kind: 'video' | 'audio' | 'image'; info: string } | null>(null);
  const [thumbs, setThumbs] = useState<{ url: string; t: number; blob: Blob }[]>([]);
  const vid = useRef<HTMLVideoElement>(null);
  const urls = useRef<string[]>([]);
  const cancel = useRef(false);
  const keep = (b: Blob) => { const u = URL.createObjectURL(b); urls.current.push(u); return u; };
  useEffect(() => { cancel.current = false; return () => { cancel.current = true; urls.current.forEach((x) => URL.revokeObjectURL(x)); }; }, []);

  const load = (fs: File[]) => {
    const f = fs[0];
    if (!f) return;
    setError(null); setOut(null); setThumbs([]); setMeta(null); setExtra([]);
    urls.current.forEach((x) => URL.revokeObjectURL(x));
    urls.current = [];
    const u = URL.createObjectURL(f);
    urls.current.push(u);
    setFile(f); setSrc(u);
    const probe = document.createElement('video');
    probe.preload = 'metadata';
    probe.onloadedmetadata = async () => {
      const d = probe.duration;
      setMeta({ w: probe.videoWidth, h: probe.videoHeight, d });
      setO((s) => ({ ...s, start: 0, end: Number(d.toFixed(2)), gifStart: 0, gifDur: Math.min(3, Number(d.toFixed(2))), width: Math.min(320, probe.videoWidth || 320) }));
      if (mode === 'metadata') {
        const lines: string[] = [];
        const pv = probe as HTMLVideoElement & { mozHasAudio?: boolean; webkitAudioDecodedByteCount?: number };
        if (f.size < 150e6) {
          try {
            const a = await decodeFile(f);
            lines.push(`Audio: ${a.channels.length} ch, ${a.sampleRate} Hz, ${fmtTime(durationOf(a))}`);
          } catch {
            lines.push('Audio: none detected (or not decodable by this browser)');
          }
        } else if (pv.mozHasAudio !== undefined) lines.push(`Audio: ${pv.mozHasAudio ? 'yes' : 'no'}`);
        setExtra(lines);
      }
    };
    probe.onerror = () => setError('This browser cannot decode this video (unsupported container or codec).');
    probe.src = u;
  };
  useStagedFiles(load);

  const set = (k: string, v: string, num = true) => {
    if (busy) return;
    setO((s) => ({ ...s, [k]: num ? Number(v) : v }));
    setOut(null);
    setThumbs([]);
  };
  const fail = (e: unknown) => setError(e instanceof Error ? e.message : 'Processing failed.');
  const frameSize = (w: number) => ({ w, h: Math.max(2, Math.round((w * (meta?.h ?? 9)) / (meta?.w ?? 16)) & ~1) });

  const makeVideo = () => document.createElement('video');
  const prep = async () => {
    const v = makeVideo();
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    v.src = src!;
    await new Promise<void>((res, rej) => { v.onloadeddata = () => res(); v.onerror = () => rej(new Error('Cannot decode this video.')); });
    return v;
  };

  const runThumbs = async () => {
    const v = await prep();
    const { w, h } = frameSize(320);
    const n = Math.max(1, Math.min(60, o.count));
    const list: { url: string; t: number; blob: Blob }[] = [];
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d')!;
    for (let i = 0; i < n; i++) {
      const t = Math.min(meta!.d - 0.05, ((i + 0.5) / n) * meta!.d);
      await seek(v, t);
      ctx.drawImage(v, 0, 0, w, h);
      const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/jpeg', 0.9));
      list.push({ url: keep(blob), t, blob });
      setProgress((i + 1) / n);
    }
    setThumbs(list);
  };

  const sheet = async () => {
    const imgs = await Promise.all(thumbs.map((t) => new Promise<HTMLImageElement>((r) => { const im = new Image(); im.onload = () => r(im); im.src = t.url; })));
    const cols = Math.min(4, imgs.length);
    const rows = Math.ceil(imgs.length / cols);
    const w = imgs[0].width; const h = imgs[0].height;
    const c = document.createElement('canvas');
    c.width = cols * w; c.height = rows * h;
    const ctx = c.getContext('2d')!;
    ctx.font = '14px sans-serif';
    imgs.forEach((im, i) => {
      const x = (i % cols) * w; const y = Math.floor(i / cols) * h;
      ctx.drawImage(im, x, y);
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x, y + h - 20, 64, 20);
      ctx.fillStyle = '#fff'; ctx.fillText(fmtTime(thumbs[i].t), x + 4, y + h - 5);
    });
    c.toBlob((b) => b && downloadBlob(b, `${stemName(file!.name)}-contact-sheet.png`));
  };

  const runGif = async () => {
    const v = await prep();
    const { w, h } = frameSize(Math.max(16, Math.min(640, o.width)));
    const fps = Math.max(1, Math.min(25, o.fps));
    const dur = Math.min(o.gifDur, meta!.d - o.gifStart);
    const n = Math.floor(dur * fps);
    if (n < 1) throw new Error('Selected range is too short.');
    if (n > 250) throw new Error('Too many frames (max 250). Lower the duration or FPS.');
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    const frames: ImageData[] = [];
    for (let i = 0; i < n; i++) {
      if (cancel.current) return;
      await seek(v, Math.min(meta!.d - 0.01, o.gifStart + i / fps));
      ctx.drawImage(v, 0, 0, w, h);
      frames.push(ctx.getImageData(0, 0, w, h));
      setProgress((i + 1) / n);
      if (i % 4 === 3) await new Promise((r) => setTimeout(r, 0));
    }
    const blob = encodeGif(frames, w, h, 1000 / fps);
    setOut({ blob, url: keep(blob), name: `${stemName(file!.name)}.gif`, kind: 'image', info: `${w}x${h}, ${n} frames, ${formatBytes(blob.size)}` });
  };

  const runReencode = async () => {
    const v = makeVideo();
    v.playsInline = true; v.preload = 'auto';
    v.src = src!;
    await new Promise<void>((res, rej) => { v.onloadeddata = () => res(); v.onerror = () => rej(new Error('Cannot decode this video.')); });
    const rotated = mode === 'rotate' && (o.rot === 90 || o.rot === 270);
    const vw = meta!.w; const vh = meta!.h;
    const cw = (rotated ? vh : vw) & ~1; const ch = (rotated ? vw : vh) & ~1;
    const c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    const ctx = c.getContext('2d')!;
    const start = mode === 'trim' ? o.start : 0;
    const end = mode === 'trim' ? Math.min(o.end, meta!.d) : meta!.d;
    if (end - start < 0.1) throw new Error('Trim range is too short.');
    const rate = mode === 'speed' ? o.speed : 1;
    v.playbackRate = rate;
    const stream = c.captureStream(30);
    let actx: AudioContext | null = null;
    if (mode !== 'mute') {
      try {
        actx = new AudioContext();
        const dst = actx.createMediaStreamDestination();
        actx.createMediaElementSource(v).connect(dst);
        dst.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
      } catch { /* video without usable audio */ }
    } else v.muted = true;
    const mime = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m));
    const rec = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: Math.min(12e6, Math.max(2e6, cw * ch * 4)) });
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const done = new Promise<void>((r) => (rec.onstop = () => r()));
    await seek(v, start);
    let raf = 0;
    const draw = () => {
      ctx.save();
      ctx.clearRect(0, 0, cw, ch);
      ctx.translate(cw / 2, ch / 2);
      if (mode === 'rotate') {
        ctx.rotate((o.rot * Math.PI) / 180);
        ctx.scale(o.flip === 'h' ? -1 : 1, o.flip === 'v' ? -1 : 1);
      }
      ctx.drawImage(v, -vw / 2, -vh / 2, vw, vh);
      ctx.restore();
      setProgress(Math.min(1, (v.currentTime - start) / (end - start)));
      if (v.currentTime >= end || v.ended || cancel.current) { v.pause(); if (rec.state !== 'inactive') rec.stop(); return; }
      raf = window.setTimeout(draw, 1000 / 30);
    };
    rec.start(500);
    await v.play();
    draw();
    await done;
    clearTimeout(raf);
    void actx?.close();
    stream.getTracks().forEach((t) => t.stop());
    const blob = new Blob(chunks, { type: 'video/webm' });
    if (!blob.size) throw new Error('Recording produced no data.');
    setOut({ blob, url: keep(blob), name: `${stemName(file!.name)}-${mode}.webm`, kind: 'video', info: `${cw}x${ch} WebM, ${formatBytes(blob.size)}` });
  };

  const runAudio = async () => {
    const a = await decodeFile(file!).catch(() => { throw new Error('No audio track found, or this browser cannot decode the audio of this file.'); });
    const blob = encodeWav(a);
    setOut({ blob, url: keep(blob), name: `${stemName(file!.name)}.wav`, kind: 'audio', info: `${fmtTime(durationOf(a))} · ${a.sampleRate} Hz · ${a.channels.length} ch · ${formatBytes(blob.size)}` });
  };

  const run = async () => {
    if (!file || !src || !meta) return;
    setBusy(true); setError(null); setOut(null); setProgress(0);
    try {
      if (mode === 'thumbnails') await runThumbs();
      else if (mode === 'gif') await runGif();
      else if (mode === 'extract-audio') await runAudio();
      else if (reencode.includes(mode)) await runReencode();
    } catch (e) { fail(e); }
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <FileDropzone onFiles={load} accept="video/*,.mp4,.webm,.mov,.mkv,.m4v" acceptedMimeTypes={['video/*']} label="Drop a video file" sublabel="Processed locally; nothing is uploaded" />
      {error && <div className="rounded-lg bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-sm p-3">{error}</div>}
      {file && src && meta && (
        <>
          <video ref={vid} src={src} controls className="w-full max-h-80 rounded-lg bg-black" />
          <div className="text-sm text-gray-600 dark:text-gray-300">{file.name} — {meta.w}x{meta.h} · {fmtTime(meta.d)} · {formatBytes(file.size)}</div>
          {mode === 'metadata' && (
            <table className="text-sm w-full">
              <tbody>
                {[['File name', file.name], ['Type', file.type || 'unknown'], ['Size', `${formatBytes(file.size)} (${file.size} bytes)`], ['Resolution', `${meta.w} x ${meta.h}`], ['Aspect ratio', (meta.w / meta.h).toFixed(3)], ['Duration', `${meta.d.toFixed(3)} s (${fmtTime(meta.d)})`], ['Average bitrate', `${Math.round((file.size * 8) / meta.d / 1000)} kbps`], ['Last modified', new Date(file.lastModified).toLocaleString()], ...extra.map((l) => l.split(': ') as [string, string])].map(([k, val]) => (
                  <tr key={k} className="border-b border-gray-200 dark:border-gray-800"><td className="py-1 pr-4 font-medium text-gray-700 dark:text-gray-300">{k}</td><td className="py-1 text-gray-600 dark:text-gray-400">{val}</td></tr>
                ))}
              </tbody>
            </table>
          )}
          {mode !== 'metadata' && (
            <div className="grid gap-4 sm:grid-cols-3">
              {mode === 'trim' && (<><div><label className="block text-sm mb-1">Start (s)</label><input className={inp} type="number" min={0} step={0.1} value={o.start} onChange={(e) => set('start', e.target.value)} /></div><div><label className="block text-sm mb-1">End (s)</label><input className={inp} type="number" min={0} step={0.1} value={o.end} onChange={(e) => set('end', e.target.value)} /></div></>)}
              {mode === 'speed' && <div><label className="block text-sm mb-1">Speed (0.25-4x)</label><input className={inp} type="number" min={0.25} max={4} step={0.25} value={o.speed} onChange={(e) => set('speed', e.target.value)} /></div>}
              {mode === 'rotate' && (<><div><label className="block text-sm mb-1">Rotate</label><select className={inp} value={o.rot} onChange={(e) => set('rot', e.target.value)}>{[0, 90, 180, 270].map((r) => <option key={r} value={r}>{r} degrees clockwise</option>)}</select></div><div><label className="block text-sm mb-1">Flip</label><select className={inp} value={o.flip} onChange={(e) => set('flip', e.target.value, false)}><option value="none">None</option><option value="h">Horizontal</option><option value="v">Vertical</option></select></div></>)}
              {mode === 'thumbnails' && <div><label className="block text-sm mb-1">Number of frames (1-60)</label><input className={inp} type="number" min={1} max={60} value={o.count} onChange={(e) => set('count', e.target.value)} /></div>}
              {mode === 'gif' && (<><div><label className="block text-sm mb-1">Start (s)</label><input className={inp} type="number" min={0} step={0.5} value={o.gifStart} onChange={(e) => set('gifStart', e.target.value)} /></div><div><label className="block text-sm mb-1">Length (s)</label><input className={inp} type="number" min={0.5} step={0.5} value={o.gifDur} onChange={(e) => set('gifDur', e.target.value)} /></div><div><label className="block text-sm mb-1">FPS (1-25)</label><input className={inp} type="number" min={1} max={25} value={o.fps} onChange={(e) => set('fps', e.target.value)} /></div><div><label className="block text-sm mb-1">Width (px)</label><input className={inp} type="number" min={16} max={640} value={o.width} onChange={(e) => set('width', e.target.value)} /></div></>)}
            </div>
          )}
          {reencode.includes(mode) && <p className="text-xs text-gray-500">This re-encodes to WebM in real time (it plays the video through while recording), so it takes about as long as the clip{mode === 'speed' ? ` divided by ${o.speed}` : ''} and quality is slightly lower than the original. Keep this tab visible while it runs.</p>}
          {mode === 'gif' && <p className="text-xs text-gray-500">GIFs use a fixed 216-colour palette with dithering, so photos look grainier than the source.</p>}
          {mode !== 'metadata' && (
            <button className={btn} disabled={busy} onClick={run}>{busy ? `Working… ${Math.round(progress * 100)}%` : tool.name}</button>
          )}
        </>
      )}
      {out && (
        <div className="space-y-2 rounded-lg border border-gray-200 dark:border-gray-800 p-3">
          {out.kind === 'video' && <video controls src={out.url} className="w-full max-h-80 rounded bg-black" />}
          {out.kind === 'audio' && <audio controls src={out.url} className="w-full" />}
          {out.kind === 'image' && <img src={out.url} alt="Result" className="max-w-full rounded" />}
          <div className="text-xs text-gray-500">{out.info}</div>
          <button className={btn} onClick={() => downloadBlob(out.blob, out.name)}><Download size={16} /> Download</button>
        </div>
      )}
      {thumbs.length > 0 && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {thumbs.map((t, i) => (
              <button key={i} onClick={() => downloadBlob(t.blob, `${stemName(file!.name)}-${t.t.toFixed(1)}s.jpg`)} className="relative" title="Click to download">
                <img src={t.url} alt={`Frame at ${fmtTime(t.t)}`} className="rounded w-full" />
                <span className="absolute bottom-1 left-1 bg-black/60 text-white text-xs px-1 rounded">{fmtTime(t.t)}</span>
              </button>
            ))}
          </div>
          <button className={btn} onClick={sheet}><Download size={16} /> Download contact sheet (PNG)</button>
        </div>
      )}
    </div>
  );
}
