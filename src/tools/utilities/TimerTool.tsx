import { useCallback, useEffect, useRef, useState } from 'react';
import { beep } from '../utilkit/audio';
import { NumField, btn2Cls, btnCls, cardCls } from '../utilkit/kit';

export type TimerMode = 'stopwatch' | 'countdown' | 'pomodoro';
const p2 = (n: number) => String(n).padStart(2, '0');
export function fmtClock(ms: number, cs = false) {
  const t = Math.max(0, ms);
  const h = Math.floor(t / 3600000), m = Math.floor((t % 3600000) / 60000), s = Math.floor((t % 60000) / 1000);
  return `${h > 0 ? h + ':' : ''}${p2(m)}:${p2(s)}${cs ? '.' + p2(Math.floor((t % 1000) / 10)) : ''}`;
}

/** Drift-free ticking timer based on absolute timestamps. */
function useClock() {
  const [running, setRunning] = useState(false);
  const [now, setNow] = useState(0);
  const startRef = useRef(0);
  const baseRef = useRef(0);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(baseRef.current + performance.now() - startRef.current), 30);
    return () => clearInterval(id);
  }, [running]);
  const start = useCallback(() => { startRef.current = performance.now(); setRunning(true); }, []);
  const pause = useCallback(() => {
    baseRef.current += performance.now() - startRef.current;
    setNow(baseRef.current);
    setRunning(false);
  }, []);
  const reset = useCallback(() => { baseRef.current = 0; setNow(0); setRunning(false); }, []);
  return { running, elapsed: now, start, pause, reset };
}

function Stopwatch() {
  const c = useClock();
  const [laps, setLaps] = useState<number[]>([]);
  return (
    <div className={`${cardCls} space-y-4 text-center`}>
      <div className="font-mono text-6xl font-semibold tabular-nums" data-testid="clock">{fmtClock(c.elapsed, true)}</div>
      <div className="flex justify-center gap-2">
        {c.running ? <button type="button" className={btnCls} onClick={c.pause}>Pause</button> : <button type="button" className={btnCls} onClick={c.start}>{c.elapsed > 0 ? 'Resume' : 'Start'}</button>}
        <button type="button" className={btn2Cls} disabled={!c.running} onClick={() => setLaps([...laps, c.elapsed])}>Lap</button>
        <button type="button" className={btn2Cls} onClick={() => { c.reset(); setLaps([]); }}>Reset</button>
      </div>
      {laps.length > 0 && (
        <ol className="mx-auto max-w-xs space-y-1 text-left font-mono text-sm">
          {laps.map((l, i) => <li key={i} className="flex justify-between"><span>Lap {i + 1}</span><span>{fmtClock(l - (laps[i - 1] ?? 0), true)}</span><span className="text-zinc-500">{fmtClock(l, true)}</span></li>)}
        </ol>
      )}
    </div>
  );
}

function Countdown() {
  const [h, setH] = useState(0);
  const [m, setM] = useState(5);
  const [s, setS] = useState(0);
  const [done, setDone] = useState(false);
  const c = useClock();
  const total = Math.max(0, (h || 0) * 3600 + (m || 0) * 60 + (s || 0)) * 1000;
  const left = Math.max(0, total - c.elapsed);
  useEffect(() => {
    if (c.running && left <= 0 && total > 0) { c.pause(); setDone(true); beep(880, 400); setTimeout(() => beep(660, 400), 450); }
  }, [left, c, total]);
  useEffect(() => {
    if (!c.running) return;
    const prev = document.title;
    document.title = `${fmtClock(left)} - Timer`;
    return () => { document.title = prev; };
  }, [left, c.running]);
  return (
    <div className={`${cardCls} space-y-4 text-center`}>
      <div className="font-mono text-6xl font-semibold tabular-nums" data-testid="clock">{fmtClock(left)}</div>
      {done && <div role="status" className="text-lg font-medium text-emerald-600">Time is up!</div>}
      <div className="mx-auto grid max-w-sm grid-cols-3 gap-3">
        <NumField label="Hours" value={h} onChange={setH} min={0} /><NumField label="Minutes" value={m} onChange={setM} min={0} /><NumField label="Seconds" value={s} onChange={setS} min={0} />
      </div>
      <div className="flex justify-center gap-2">
        {c.running ? <button type="button" className={btnCls} onClick={c.pause}>Pause</button> : <button type="button" className={btnCls} disabled={total === 0 || left === 0} onClick={() => { setDone(false); c.start(); }}>{c.elapsed > 0 ? 'Resume' : 'Start'}</button>}
        <button type="button" className={btn2Cls} onClick={() => { c.reset(); setDone(false); }}>Reset</button>
      </div>
    </div>
  );
}

type Phase = 'Focus' | 'Short break' | 'Long break';
function Pomodoro() {
  const [cfg, setCfg] = useState({ Focus: 25, 'Short break': 5, 'Long break': 15 });
  const [phase, setPhase] = useState<Phase>('Focus');
  const [round, setRound] = useState(1);
  const c = useClock();
  const total = Math.max(1, cfg[phase]) * 60000;
  const left = Math.max(0, total - c.elapsed);
  const next = () => {
    let np: Phase;
    let nr = round;
    if (phase === 'Focus') np = round % 4 === 0 ? 'Long break' : 'Short break';
    else { np = 'Focus'; nr = phase === 'Long break' ? 1 : round + 1; }
    setPhase(np); setRound(nr); c.reset();
  };
  useEffect(() => {
    if (c.running && left <= 0) { beep(880, 300); c.pause(); setTimeout(next, 0); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, c.running]);
  return (
    <div className={`${cardCls} space-y-4 text-center`}>
      <div className="text-sm font-medium text-indigo-600 dark:text-indigo-400" data-testid="phase">{phase} - round {round}</div>
      <div className="font-mono text-6xl font-semibold tabular-nums" data-testid="clock">{fmtClock(left)}</div>
      <div className="flex justify-center gap-2">
        {c.running ? <button type="button" className={btnCls} onClick={c.pause}>Pause</button> : <button type="button" className={btnCls} onClick={c.start}>{c.elapsed > 0 ? 'Resume' : 'Start'}</button>}
        <button type="button" className={btn2Cls} onClick={next}>Skip</button>
        <button type="button" className={btn2Cls} onClick={() => { c.reset(); setPhase('Focus'); setRound(1); }}>Reset</button>
      </div>
      <div className="mx-auto grid max-w-md grid-cols-3 items-end gap-3">
        {(Object.keys(cfg) as Phase[]).map((k) => <NumField key={k} label={`${k} (min)`} value={cfg[k]} min={1} onChange={(n) => { setCfg({ ...cfg, [k]: Number.isFinite(n) ? n : 1 }); }} />)}
      </div>
    </div>
  );
}

export default function TimerTool({ mode = 'stopwatch' }: { mode?: TimerMode }) {
  if (mode === 'countdown') return <Countdown />;
  if (mode === 'pomodoro') return <Pomodoro />;
  return <Stopwatch />;
}
