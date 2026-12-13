import { useEffect, useMemo, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolDefinition } from '../../types/tool';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob } from '../../utils/fileUtils';
import { decodeFile, durationOf, encodeWav, fmtTime, mapCh, peak, resampleRatio, stemName, timeStretch, type PCM } from './mediaLib';

export type AudioFxMode = 'volume' | 'fade' | 'speed' | 'reverse' | 'normalize' | 'silence' | 'mono' | 'towav' | 'join' | 'pitch';

const lbl = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1';
const inp = 'w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm';
const btn = 'inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50';

function Num({ label, value, set, min, max, step, unit }: { label: string; value: number; set: (n: number) => void; min: number; max: number; step: number; unit?: string }) {
  return (
    <div>
      <label className={lbl}>
        {label}: {value}
        {unit}
      </label>
      <input type="range" className="w-full" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} />
    </div>
  );
}

function process(mode: AudioFxMode, srcs: PCM[], o: Record<string, number | boolean>): PCM {
  const p = srcs[0];
  const sr = p.sampleRate;
  switch (mode) {
    case 'volume': {
      const g = Math.pow(10, (o.db as number) / 20);
      return mapCh(p, (d) => d.map((x) => Math.max(-1, Math.min(1, x * g))));
    }
    case 'fade': {
      const fi = Math.floor((o.fadeIn as number) * sr);
      const fo = Math.floor((o.fadeOut as number) * sr);
      return mapCh(p, (d) => {
        const out = d.slice();
        for (let i = 0; i < out.length; i++) {
          if (i < fi) out[i] *= i / fi;
          const r = out.length - 1 - i;
          if (r < fo) out[i] *= r / fo;
        }
        return out;
      });
    }
    case 'speed': {
      const s = o.speed as number;
      return mapCh(p, (d) => (o.keepPitch ? timeStretch(d, s, sr) : resampleRatio(d, s)));
    }
    case 'pitch': {
      const tempo = o.tempo as number;
      const r = Math.pow(2, (o.semi as number) / 12);
      return mapCh(p, (d) => {
        let x = d;
        // pitch shift: stretch by r (longer) then play r times faster, net duration unchanged
        if (Math.abs(r - 1) > 1e-4) x = resampleRatio(timeStretch(x, 1 / r, sr), r);
        if (Math.abs(tempo - 1) > 1e-4) x = timeStretch(x, tempo, sr);
        return x;
      });
    }
    case 'reverse':
      return mapCh(p, (d) => d.slice().reverse());
    case 'normalize': {
      const target = Math.pow(10, (o.target as number) / 20);
      const pk = peak(p);
      const g = pk > 0 ? target / pk : 1;
      return mapCh(p, (d) => d.map((x) => x * g));
    }
    case 'silence': {
      const thr = Math.pow(10, (o.thresh as number) / 20);
      const minLen = Math.floor((o.minSil as number) * sr);
      const n = p.channels[0].length;
      const keep = new Uint8Array(n).fill(1);
      let runStart = -1;
      const loud = (i: number) => p.channels.some((c) => Math.abs(c[i]) > thr);
      for (let i = 0; i <= n; i++) {
        const quiet = i < n && !loud(i);
        if (quiet && runStart < 0) runStart = i;
        if (!quiet && runStart >= 0) {
          if (i - runStart >= minLen) keep.fill(0, runStart, i);
          runStart = -1;
        }
      }
      let cnt = 0;
      for (let i = 0; i < n; i++) cnt += keep[i];
      return mapCh(p, (d) => {
        const out = new Float32Array(cnt);
        let j = 0;
        for (let i = 0; i < n; i++) if (keep[i]) out[j++] = d[i];
        return out;
      });
    }
    case 'mono': {
      if (o.toStereo) {
        const l = p.channels[0];
        const r = p.channels[1] ?? l;
        const m = p.channels.length === 1 ? l : l.map((x, i) => (x + r[i]) / 2);
        return { sampleRate: sr, channels: [m.slice(), m.slice()] };
      }
      const n = p.channels[0].length;
      const m = new Float32Array(n);
      for (const c of p.channels) for (let i = 0; i < n; i++) m[i] += c[i] / p.channels.length;
      return { sampleRate: sr, channels: [m] };
    }
    case 'join': {
      const rate = srcs[0].sampleRate;
      const nc = Math.max(...srcs.map((s) => s.channels.length));
      const parts = srcs.map((s) => {
        const chans = Array.from({ length: nc }, (_, c) => s.channels[Math.min(c, s.channels.length - 1)]);
        return s.sampleRate === rate ? chans : chans.map((d) => resampleRatio(d, s.sampleRate / rate));
      });
      return {
        sampleRate: rate,
        channels: Array.from({ length: nc }, (_, c) => {
          const total = parts.reduce((a, pt) => a + pt[c].length, 0);
          const out = new Float32Array(total);
          let off = 0;
          for (const pt of parts) {
            out.set(pt[c], off);
            off += pt[c].length;
          }
          return out;
        }),
      };
    }
    default:
      return p;
  }
}

export default function AudioFxTool({ tool, mode }: { tool: ToolDefinition; mode: AudioFxMode }) {
  const [files, setFiles] = useState<File[]>([]);
  const [pcms, setPcms] = useState<PCM[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [o, setO] = useState<Record<string, number | boolean>>({
    db: 6, fadeIn: 2, fadeOut: 2, speed: 1.5, keepPitch: true, target: -1, thresh: -40, minSil: 0.5, toStereo: false, semi: 3, tempo: 1,
  });
  const [out, setOut] = useState<{ blob: Blob; url: string; info: string } | null>(null);
  const urlRef = useRef<string | null>(null);
  const multi = mode === 'join';
  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);

  const load = async (fs: File[]) => {
    if (!fs.length) return;
    setBusy(true);
    setError(null);
    setOut(null);
    try {
      const list = multi ? [...files, ...fs] : [fs[0]];
      const dec = multi ? [...pcms, ...(await Promise.all(fs.map(decodeFile)))] : [await decodeFile(fs[0])];
      setFiles(list);
      setPcms(dec);
    } catch {
      setError('Could not decode this file. It may be corrupt or use a codec your browser cannot play.');
    }
    setBusy(false);
  };
  useStagedFiles(load);

  const upd = (k: string, v: number | boolean) => {
    setO((s) => ({ ...s, [k]: v }));
    setOut(null);
  };
  const src0 = pcms[0];
  const info = useMemo(() => (src0 ? `${fmtTime(durationOf(src0))} · ${src0.sampleRate} Hz · ${src0.channels.length} ch · peak ${(20 * Math.log10(peak(src0) || 1e-9)).toFixed(1)} dBFS` : ''), [src0]);

  const run = async () => {
    if (!pcms.length) return;
    setBusy(true);
    setError(null);
    await new Promise((r) => setTimeout(r, 20));
    try {
      const res = process(mode, pcms, o);
      if (!res.channels[0]?.length) throw new Error('Result is empty (everything was removed). Adjust the settings.');
      const blob = encodeWav(res);
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const url = URL.createObjectURL(blob);
      urlRef.current = url;
      setOut({ blob, url, info: `${fmtTime(durationOf(res))} · ${res.sampleRate} Hz · ${res.channels.length} ch · ${(blob.size / 1024).toFixed(0)} KB` });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Processing failed.');
    }
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <FileDropzone
        onFiles={load}
        multiple={multi}
        accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.webm"
        acceptedMimeTypes={['audio/*', 'video/webm']}
        label={multi ? 'Drop audio files to join (in order)' : 'Drop an audio file'}
        sublabel="Decoded locally with the Web Audio API"
      />
      {files.length > 0 && (
        <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-3 text-sm text-gray-700 dark:text-gray-300">
          {multi ? (
            <ol className="list-decimal pl-5 space-y-1">
              {files.map((f, i) => (
                <li key={i} className="flex justify-between gap-2">
                  <span className="truncate">{f.name} ({fmtTime(durationOf(pcms[i]))})</span>
                  <span className="space-x-2">
                    <button className="text-indigo-600" disabled={i === 0} onClick={() => { const m = (a: unknown[]) => { const c = [...a]; [c[i - 1], c[i]] = [c[i], c[i - 1]]; return c; }; setFiles(m(files) as File[]); setPcms(m(pcms) as PCM[]); setOut(null); }}>up</button>
                    <button className="text-red-600" onClick={() => { setFiles(files.filter((_, j) => j !== i)); setPcms(pcms.filter((_, j) => j !== i)); setOut(null); }}>remove</button>
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <div><strong>{files[0].name}</strong> — {info}</div>
          )}
        </div>
      )}

      {src0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {mode === 'volume' && <Num label="Gain" value={o.db as number} set={(v) => upd('db', v)} min={-30} max={30} step={0.5} unit=" dB" />}
          {mode === 'fade' && (
            <>
              <Num label="Fade in" value={o.fadeIn as number} set={(v) => upd('fadeIn', v)} min={0} max={Math.max(1, Math.floor(durationOf(src0)))} step={0.5} unit=" s" />
              <Num label="Fade out" value={o.fadeOut as number} set={(v) => upd('fadeOut', v)} min={0} max={Math.max(1, Math.floor(durationOf(src0)))} step={0.5} unit=" s" />
            </>
          )}
          {mode === 'speed' && (
            <>
              <Num label="Speed" value={o.speed as number} set={(v) => upd('speed', v)} min={0.25} max={4} step={0.05} unit="x" />
              <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                <input type="checkbox" checked={o.keepPitch as boolean} onChange={(e) => upd('keepPitch', e.target.checked)} />
                Keep pitch (time-stretch; slight artifacts possible). Off = tape-style speed and pitch change.
              </label>
            </>
          )}
          {mode === 'pitch' && (
            <>
              <Num label="Pitch" value={o.semi as number} set={(v) => upd('semi', v)} min={-12} max={12} step={0.5} unit=" semitones" />
              <Num label="Tempo" value={o.tempo as number} set={(v) => upd('tempo', v)} min={0.5} max={2} step={0.05} unit="x" />
              <p className="sm:col-span-2 text-xs text-gray-500">Uses overlap-add time stretching plus resampling. Good for small changes (about ±5 semitones, 0.75–1.5x); large shifts on voices or chords sound phasey or robotic.</p>
            </>
          )}
          {mode === 'normalize' && <Num label="Peak target" value={o.target as number} set={(v) => upd('target', v)} min={-12} max={0} step={0.5} unit=" dBFS" />}
          {mode === 'silence' && (
            <>
              <Num label="Silence threshold" value={o.thresh as number} set={(v) => upd('thresh', v)} min={-80} max={-10} step={1} unit=" dB" />
              <Num label="Minimum silence length" value={o.minSil as number} set={(v) => upd('minSil', v)} min={0.05} max={3} step={0.05} unit=" s" />
            </>
          )}
          {mode === 'mono' && (
            <div>
              <label className={lbl}>Direction</label>
              <select className={inp} value={o.toStereo ? 's' : 'm'} onChange={(e) => upd('toStereo', e.target.value === 's')}>
                <option value="m">Stereo to mono (average channels)</option>
                <option value="s">Mono to stereo (duplicate channel)</option>
              </select>
            </div>
          )}
          {mode === 'join' && <p className="text-sm text-gray-500 sm:col-span-2">Files are joined in the order listed; different sample rates are resampled to the first file&apos;s.</p>}
          {mode === 'reverse' && <p className="text-sm text-gray-500">The whole clip will be reversed.</p>}
          {mode === 'towav' && <p className="text-sm text-gray-500">Converts to 16-bit PCM WAV at the decoded sample rate.</p>}
        </div>
      )}

      {error && <div className="rounded-lg bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-sm p-3">{error}</div>}
      <button className={btn} disabled={busy || !pcms.length} onClick={run}>
        {busy ? 'Working…' : `Apply: ${tool.name}`}
      </button>

      {out && (
        <div className="space-y-2 rounded-lg border border-gray-200 dark:border-gray-800 p-3">
          <audio controls src={out.url} className="w-full" />
          <div className="text-xs text-gray-500">{out.info}</div>
          <button className={btn} onClick={() => downloadBlob(out.blob, `${stemName(files[0]?.name ?? 'audio')}-${mode}.wav`)}>
            <Download size={16} /> Download WAV
          </button>
        </div>
      )}
    </div>
  );
}
