import { useEffect, useRef, useState } from 'react';
import { downloadBlob } from '../../utils/fileUtils';
import { encodeWav, getCtx, noiseBuffer } from '../utilkit/audio';
import { NumField, SelectField, Slider, btn2Cls, btnCls, cardCls } from '../utilkit/kit';

export type AudioGenMode = 'tone' | 'noise' | 'metronome';

function Tone() {
  const [freq, setFreq] = useState(440);
  const [wave, setWave] = useState<OscillatorType>('sine');
  const [vol, setVol] = useState(0.2);
  const [on, setOn] = useState(false);
  const safeFreq = () => (Number.isFinite(freq) ? Math.max(20, Math.min(20000, freq)) : 440);
  const osc = useRef<OscillatorNode | null>(null);
  const gain = useRef<GainNode | null>(null);
  const stop = () => { try { osc.current?.stop(); } catch { /* already stopped */ } osc.current = null; setOn(false); };
  const start = () => {
    const c = getCtx();
    const o = c.createOscillator(); const g = c.createGain();
    o.type = wave; o.frequency.value = safeFreq(); g.gain.value = vol;
    o.connect(g).connect(c.destination); o.start();
    osc.current = o; gain.current = g; setOn(true);
  };
  useEffect(() => { if (osc.current && Number.isFinite(freq)) osc.current.frequency.value = Math.max(20, Math.min(20000, freq)); }, [freq]);
  useEffect(() => { if (osc.current) osc.current.type = wave; }, [wave]);
  useEffect(() => { if (gain.current) gain.current.gain.value = vol; }, [vol]);
  useEffect(() => () => { try { osc.current?.stop(); } catch { /* noop */ } }, []);
  const download = async () => {
    const sr = 44100, len = sr * 5;
    const oc = new OfflineAudioContext(1, len, sr);
    const o = oc.createOscillator(); o.type = wave; o.frequency.value = safeFreq();
    const g = oc.createGain(); g.gain.value = vol; o.connect(g).connect(oc.destination); o.start();
    downloadBlob(encodeWav(await oc.startRendering()), `tone-${Math.round(safeFreq())}hz.wav`);
  };
  return (
    <div className={`${cardCls} space-y-3`}>
      <div className="grid gap-3 sm:grid-cols-2">
        <NumField label="Frequency (Hz, 20-20000)" value={freq} onChange={setFreq} min={20} max={20000} />
        <SelectField label="Waveform" value={wave} onChange={setWave} options={['sine', 'square', 'sawtooth', 'triangle'] as OscillatorType[]} />
      </div>
      <Slider label="Volume" value={vol} onChange={setVol} min={0} max={0.6} step={0.01} />
      <div className="flex gap-2">
        {on ? <button type="button" className={btnCls} onClick={stop}>Stop</button> : <button type="button" className={btnCls} onClick={start}>Play</button>}
        <button type="button" className={btn2Cls} onClick={download}>Download 5 s WAV</button>
      </div>
      <p className="text-xs text-zinc-500">Keep the volume low when testing with headphones.</p>
    </div>
  );
}

function Noise() {
  const [kind, setKind] = useState<'white' | 'pink' | 'brown'>('pink');
  const [vol, setVol] = useState(0.3);
  const [on, setOn] = useState(false);
  const src = useRef<AudioBufferSourceNode | null>(null);
  const gain = useRef<GainNode | null>(null);
  const stop = () => { try { src.current?.stop(); } catch { /* noop */ } src.current = null; setOn(false); };
  const start = () => {
    const c = getCtx();
    const s = c.createBufferSource(); s.buffer = noiseBuffer(c, kind); s.loop = true;
    const g = c.createGain(); g.gain.value = vol; s.connect(g).connect(c.destination); s.start();
    src.current = s; gain.current = g; setOn(true);
  };
  useEffect(() => { if (gain.current) gain.current.gain.value = vol; }, [vol]);
  useEffect(() => () => { try { src.current?.stop(); } catch { /* noop */ } }, []);
  const download = async () => {
    const oc = new OfflineAudioContext(1, 44100 * 10, 44100);
    downloadBlob(encodeWav(noiseBuffer(oc, kind, 10)), `${kind}-noise.wav`);
  };
  return (
    <div className={`${cardCls} space-y-3`}>
      <SelectField label="Noise color" value={kind} onChange={(k) => { stop(); setKind(k); }} options={['white', 'pink', 'brown'] as const} />
      <Slider label="Volume" value={vol} onChange={setVol} min={0} max={1} step={0.01} />
      <div className="flex gap-2">
        {on ? <button type="button" className={btnCls} onClick={stop}>Stop</button> : <button type="button" className={btnCls} onClick={start}>Play</button>}
        <button type="button" className={btn2Cls} onClick={download}>Download 10 s WAV</button>
      </div>
    </div>
  );
}

function Metronome() {
  const [bpm, setBpm] = useState(100);
  const [beats, setBeats] = useState(4);
  const [on, setOn] = useState(false);
  const [cur, setCur] = useState(-1);
  const state = useRef({ bpm, beats });
  state.current = { bpm: Number.isFinite(bpm) ? Math.max(20, Math.min(300, bpm)) : 100, beats: Math.max(1, Math.floor(beats) || 4) };
  useEffect(() => {
    if (!on) { setCur(-1); return; }
    const c = getCtx();
    let next = c.currentTime + 0.05, i = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const sched = setInterval(() => {
      while (next < c.currentTime + 0.15) {
        const o = c.createOscillator(); const g = c.createGain();
        const accent = i % state.current.beats === 0;
        o.frequency.value = accent ? 1200 : 800; g.gain.setValueAtTime(0.3, next); g.gain.exponentialRampToValueAtTime(0.001, next + 0.06);
        o.connect(g).connect(c.destination); o.start(next); o.stop(next + 0.07);
        const idx = i % state.current.beats;
        timers.push(setTimeout(() => setCur(idx), Math.max(0, (next - c.currentTime) * 1000)));
        next += 60 / state.current.bpm; i++;
      }
    }, 25);
    return () => { clearInterval(sched); timers.forEach(clearTimeout); };
  }, [on]);
  return (
    <div className={`${cardCls} space-y-4`}>
      <div className="text-center text-6xl font-bold tabular-nums" data-testid="bpm">{state.current.bpm}</div>
      <Slider label="Tempo (BPM)" value={state.current.bpm} onChange={setBpm} min={20} max={300} />
      <div className="max-w-40"><NumField label="Beats per bar" value={beats} onChange={setBeats} min={1} max={16} /></div>
      <div className="flex justify-center gap-2">{Array.from({ length: state.current.beats }, (_, k) => <span key={k} className={`h-4 w-4 rounded-full ${cur === k ? (k === 0 ? 'bg-pink-500' : 'bg-indigo-500') : 'bg-zinc-300 dark:bg-zinc-700'}`} />)}</div>
      <button type="button" className={btnCls} onClick={() => setOn(!on)}>{on ? 'Stop' : 'Start'}</button>
    </div>
  );
}

export default function AudioGenTool({ mode = 'tone' }: { mode?: AudioGenMode }) {
  if (mode === 'noise') return <Noise />;
  if (mode === 'metronome') return <Metronome />;
  return <Tone />;
}
