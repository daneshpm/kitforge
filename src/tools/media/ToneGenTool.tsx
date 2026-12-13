import { useEffect, useRef, useState } from 'react';
import { Download, Play, Square } from 'lucide-react';
import type { ToolDefinition } from '../../types/tool';
import { downloadBlob } from '../../utils/fileUtils';
import { encodeWav, type PCM } from './mediaLib';

const SR = 44100;
const inp = 'w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm';
const btn = 'inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50';
const DTMF: Record<string, [number, number]> = {
  '1': [697, 1209], '2': [697, 1336], '3': [697, 1477], A: [697, 1633],
  '4': [770, 1209], '5': [770, 1336], '6': [770, 1477], B: [770, 1633],
  '7': [852, 1209], '8': [852, 1336], '9': [852, 1477], C: [852, 1633],
  '*': [941, 1209], '0': [941, 1336], '#': [941, 1477], D: [941, 1633],
};

function gen(mode: string, p: Record<string, number | string>): PCM {
  if (mode === 'binaural') {
    const n = Math.floor(SR * (p.dur as number));
    const base = p.base as number;
    const beat = p.beat as number;
    const l = new Float32Array(n);
    const r = new Float32Array(n);
    const fade = Math.min(n / 2, SR * 0.5);
    for (let i = 0; i < n; i++) {
      const e = Math.min(1, i / fade, (n - 1 - i) / fade) * 0.4;
      l[i] = Math.sin((2 * Math.PI * (base - beat / 2) * i) / SR) * e;
      r[i] = Math.sin((2 * Math.PI * (base + beat / 2) * i) / SR) * e;
    }
    return { sampleRate: SR, channels: [l, r] };
  }
  if (mode === 'dtmf') {
    const on = Math.floor(SR * (p.tone as number));
    const gap = Math.floor(SR * (p.gap as number));
    const keys = (p.digits as string).toUpperCase().split('').filter((k) => DTMF[k]);
    const out = new Float32Array(keys.length * (on + gap));
    keys.forEach((k, j) => {
      const [f1, f2] = DTMF[k];
      for (let i = 0; i < on; i++) {
        const e = Math.min(1, i / 100, (on - 1 - i) / 100);
        out[j * (on + gap) + i] = (Math.sin((2 * Math.PI * f1 * i) / SR) + Math.sin((2 * Math.PI * f2 * i) / SR)) * 0.25 * e;
      }
    });
    return { sampleRate: SR, channels: [out] };
  }
  // sweep
  const n = Math.floor(SR * (p.dur as number));
  const f0 = p.f0 as number;
  const f1 = p.f1 as number;
  const out = new Float32Array(n);
  const T = n / SR;
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = p.curve === 'log' ? f0 * Math.pow(f1 / f0, t / T) : f0 + ((f1 - f0) * t) / T;
    phase += (2 * Math.PI * f) / SR;
    out[i] = Math.sin(phase) * 0.5 * Math.min(1, i / 200, (n - 1 - i) / 200);
  }
  return { sampleRate: SR, channels: [out] };
}

export default function ToneGenTool({ tool, mode }: { tool: ToolDefinition; mode: 'binaural' | 'dtmf' | 'sweep' }) {
  const [p, setP] = useState<Record<string, number | string>>({ dur: 30, base: 200, beat: 10, digits: '5551234#', tone: 0.2, gap: 0.1, f0: 20, f1: 20000, curve: 'log' });
  const [url, setUrl] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const urlRef = useRef<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);
  const set = (k: string, v: string, num = true) => {
    setP((s) => ({ ...s, [k]: num ? Number(v) : v }));
    setUrl(null);
    setBlob(null);
    setPlaying(false);
  };

  const make = () => {
    setError(null);
    try {
      if (mode === 'dtmf' && !(p.digits as string).toUpperCase().split('').some((k) => DTMF[k])) throw new Error('Enter at least one valid key (0-9, *, #, A-D).');
      if (mode === 'sweep' && (!((p.f0 as number) > 0) || !((p.f1 as number) > 0) || (p.f1 as number) > SR / 2 || (p.f0 as number) > SR / 2)) throw new Error('Frequencies must be positive and at most 22050 Hz.');
      if (mode === 'binaural' && ((p.base as number) - (p.beat as number) / 2 <= 0)) throw new Error('Beat frequency is too large for this carrier.');
      if (mode === 'dtmf' && (!((p.tone as number) >= 0.02) || !((p.gap as number) >= 0) || (p.tone as number) > 5 || (p.gap as number) > 5 || (p.digits as string).length > 200)) throw new Error('Tone length must be 0.02-5 s, gap 0-5 s, and at most 200 digits.');
      if (mode !== 'dtmf' && (!((p.dur as number) > 0) || (p.dur as number) > 600)) throw new Error('Duration must be between 0 and 600 seconds.');
      const b = encodeWav(gen(mode, p));
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const u = URL.createObjectURL(b);
      urlRef.current = u;
      setUrl(u);
      setBlob(b);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {mode === 'binaural' && (
          <>
            <div><label className="block text-sm mb-1">Carrier frequency (Hz)</label><input className={inp} type="number" min={50} max={1000} value={p.base} onChange={(e) => set('base', e.target.value)} /></div>
            <div><label className="block text-sm mb-1">Beat frequency (Hz): 1-4 delta, 4-8 theta, 8-13 alpha, 13-30 beta</label><input className={inp} type="number" min={0.5} max={40} step={0.5} value={p.beat} onChange={(e) => set('beat', e.target.value)} /></div>
            <p className="sm:col-span-2 text-xs text-gray-500">Use headphones: the left ear gets carrier - beat/2 and the right ear carrier + beat/2.</p>
          </>
        )}
        {mode === 'dtmf' && (
          <>
            <div className="sm:col-span-2"><label className="block text-sm mb-1">Digits (0-9 * # A-D)</label><input className={inp} value={p.digits} onChange={(e) => set('digits', e.target.value, false)} /></div>
            <div><label className="block text-sm mb-1">Tone length (s)</label><input className={inp} type="number" min={0.05} step={0.05} value={p.tone} onChange={(e) => set('tone', e.target.value)} /></div>
            <div><label className="block text-sm mb-1">Gap (s)</label><input className={inp} type="number" min={0} step={0.05} value={p.gap} onChange={(e) => set('gap', e.target.value)} /></div>
          </>
        )}
        {mode === 'sweep' && (
          <>
            <div><label className="block text-sm mb-1">Start (Hz)</label><input className={inp} type="number" value={p.f0} onChange={(e) => set('f0', e.target.value)} /></div>
            <div><label className="block text-sm mb-1">End (Hz)</label><input className={inp} type="number" value={p.f1} onChange={(e) => set('f1', e.target.value)} /></div>
            <div><label className="block text-sm mb-1">Curve</label><select className={inp} value={p.curve} onChange={(e) => set('curve', e.target.value, false)}><option value="log">Logarithmic</option><option value="lin">Linear</option></select></div>
          </>
        )}
        {mode !== 'dtmf' && <div><label className="block text-sm mb-1">Duration (s)</label><input className={inp} type="number" min={1} max={600} value={p.dur} onChange={(e) => set('dur', e.target.value)} /></div>}
      </div>
      {error && <div className="rounded-lg bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-sm p-3">{error}</div>}
      <button className={btn} onClick={make}>Generate {tool.name}</button>
      {url && blob && (
        <div className="space-y-2 rounded-lg border border-gray-200 dark:border-gray-800 p-3">
          <audio ref={audioRef} controls src={url} className="w-full" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
          <div className="flex gap-2">
            <button className={btn} onClick={() => (playing ? audioRef.current?.pause() : void audioRef.current?.play())}>{playing ? <Square size={16} /> : <Play size={16} />}{playing ? 'Stop' : 'Play'}</button>
            <button className={btn} onClick={() => downloadBlob(blob, `${mode}.wav`)}><Download size={16} /> Download WAV</button>
          </div>
        </div>
      )}
    </div>
  );
}
