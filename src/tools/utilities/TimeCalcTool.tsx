import { useMemo, useState } from 'react';
import { ErrorMsg, Field, NumField, SelectField, Stat, cardCls, fmt, inputCls } from '../utilkit/kit';
import {
  addBusinessDays, addMonthsClamped, ageBetween, countWorkdays, fmtDuration, formatInZone, pad, parseDuration, parseYmd, ymd, zonedToUtc,
} from '../utilkit/timeMath';

export type TimeCalcMode = 'timezone' | 'workdays' | 'add-days' | 'age' | 'duration';
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function Zone() {
  const zones = useMemo(() => {
    try { return (Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf('timeZone'); } catch { return ['UTC']; }
  }, []);
  const all = useMemo(() => (zones.includes('UTC') ? zones : ['UTC', ...zones]), [zones]);
  const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const [from, setFrom] = useState(localTz);
  const [dt, setDt] = useState(() => { const d = new Date(); return `${todayStr()}T${pad(d.getHours())}:${pad(d.getMinutes())}`; });
  const [targets, setTargets] = useState(['UTC', 'America/New_York', 'Europe/London', 'Asia/Kolkata', 'Asia/Tokyo', 'Australia/Sydney']);
  const [extra, setExtra] = useState('America/Los_Angeles');
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(dt);
  const utc = m ? zonedToUtc(+m[1], +m[2], +m[3], +m[4], +m[5], from) : NaN;
  return (
    <div className="space-y-4">
      <div className={`${cardCls} grid gap-3 sm:grid-cols-2`}>
        <Field label="Date and time"><input type="datetime-local" className={inputCls} value={dt} onChange={(e) => setDt(e.target.value)} /></Field>
        <SelectField label="From time zone" value={from} onChange={setFrom} options={all} />
      </div>
      {!Number.isFinite(utc) ? <ErrorMsg msg="Pick a valid date and time." /> : (
        <div className={`${cardCls} space-y-2`}>
          {targets.map((tz) => (
            <div key={tz} className="flex items-center justify-between gap-3 border-b border-zinc-100 pb-1 text-sm dark:border-zinc-800">
              <span className="font-medium">{tz}</span>
              <span className="font-mono" data-testid={`tz-${tz}`}>{formatInZone(utc, tz)}</span>
              <button type="button" className="text-xs text-zinc-500 hover:text-red-500" onClick={() => setTargets(targets.filter((x) => x !== tz))}>remove</button>
            </div>
          ))}
          <div className="flex gap-2 pt-2">
            <select className={inputCls} value={extra} onChange={(e) => setExtra(e.target.value)} aria-label="Add time zone">{all.map((z) => <option key={z}>{z}</option>)}</select>
            <button type="button" className="rounded-lg border border-zinc-300 px-3 text-sm dark:border-zinc-700" onClick={() => !targets.includes(extra) && setTargets([...targets, extra])}>Add</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Workdays() {
  const [a, setA] = useState(todayStr());
  const [b, setB] = useState(() => ymd(new Date(Date.now() + 30 * 86400000)));
  const [incl, setIncl] = useState(true);
  const [hol, setHol] = useState('');
  const [wk, setWk] = useState<'sat-sun' | 'fri-sat' | 'sun'>('sat-sun');
  const da = parseYmd(a), db = parseYmd(b);
  const holidays = new Set(hol.split(/[\s,;]+/).filter((x) => parseYmd(x)));
  const r = da && db ? countWorkdays(da, db, holidays, incl, wk === 'sat-sun' ? [0, 6] : wk === 'fri-sat' ? [5, 6] : [0]) : null;
  return (
    <div className="space-y-4">
      <div className={`${cardCls} grid gap-3 sm:grid-cols-2`}>
        <Field label="Start date"><input type="date" className={inputCls} value={a} onChange={(e) => setA(e.target.value)} /></Field>
        <Field label="End date"><input type="date" className={inputCls} value={b} onChange={(e) => setB(e.target.value)} /></Field>
        <SelectField label="Weekend" value={wk} onChange={setWk} options={[{ value: 'sat-sun', label: 'Saturday + Sunday' }, { value: 'fri-sat', label: 'Friday + Saturday' }, { value: 'sun', label: 'Sunday only' }]} />
        <label className="mt-6 flex items-center gap-2 text-sm"><input type="checkbox" checked={incl} onChange={(e) => setIncl(e.target.checked)} /> Include end date</label>
        <div className="sm:col-span-2"><Field label="Holidays (YYYY-MM-DD, comma or space separated)"><input className={inputCls} value={hol} onChange={(e) => setHol(e.target.value)} placeholder="2026-12-25, 2026-12-26" /></Field></div>
      </div>
      {r ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Working days" value={r.work} /><Stat label="Weekend days" value={r.weekend} /><Stat label="Holidays on workdays" value={r.holidays} /><Stat label="Calendar days" value={r.total} />
        </div>
      ) : <ErrorMsg msg="Enter two valid dates." />}
    </div>
  );
}

function AddDays() {
  const [d, setD] = useState(todayStr());
  const [op, setOp] = useState<'add' | 'sub'>('add');
  const [amt, setAmt] = useState(30);
  const [unit, setUnit] = useState<'days' | 'weeks' | 'months' | 'years' | 'business'>('days');
  const [hol, setHol] = useState('');
  const base = parseYmd(d);
  let res: Date | null = null;
  if (base && Number.isFinite(amt) && Math.abs(amt) <= (unit === 'business' ? 200000 : 1e7)) {
    const k = Math.trunc(amt) * (op === 'sub' ? -1 : 1);
    if (unit === 'days') res = new Date(base.getTime() + k * 86400000);
    else if (unit === 'weeks') res = new Date(base.getTime() + k * 7 * 86400000);
    else if (unit === 'months') res = addMonthsClamped(base, k);
    else if (unit === 'years') res = addMonthsClamped(base, k * 12);
    else res = addBusinessDays(base, k, new Set(hol.split(/[\s,;]+/).filter((x) => parseYmd(x))));
    if (res && (Number.isNaN(res.getTime()) || res.getUTCFullYear() < 0 || res.getUTCFullYear() > 9999)) res = null;
  }
  return (
    <div className="space-y-4">
      <div className={`${cardCls} grid gap-3 sm:grid-cols-4`}>
        <Field label="Start date"><input type="date" className={inputCls} value={d} onChange={(e) => setD(e.target.value)} /></Field>
        <SelectField label="Operation" value={op} onChange={setOp} options={[{ value: 'add', label: 'Add' }, { value: 'sub', label: 'Subtract' }]} />
        <NumField label="Amount" value={amt} onChange={setAmt} />
        <SelectField label="Unit" value={unit} onChange={setUnit} options={['days', 'weeks', 'months', 'years', 'business']} />
        {unit === 'business' && <div className="sm:col-span-4"><Field label="Holidays to skip (YYYY-MM-DD)"><input className={inputCls} value={hol} onChange={(e) => setHol(e.target.value)} /></Field></div>}
      </div>
      {res ? <div className="grid grid-cols-2 gap-3"><Stat label="Result" value={ymd(res)} /><Stat label="Weekday" value={DAYS[res.getUTCDay()]} /></div> : <ErrorMsg msg="Enter a valid date and a smaller amount (result must fall in years 0-9999)." />}
    </div>
  );
}

function Age() {
  const [b, setB] = useState('1995-06-15');
  const [asOf, setAsOf] = useState(todayStr());
  const db = parseYmd(b), da = parseYmd(asOf);
  const r = db && da && db <= da ? ageBetween(db, da) : null;
  return (
    <div className="space-y-4">
      <div className={`${cardCls} grid gap-3 sm:grid-cols-2`}>
        <Field label="Date of birth"><input type="date" className={inputCls} value={b} onChange={(e) => setB(e.target.value)} /></Field>
        <Field label="Age at date"><input type="date" className={inputCls} value={asOf} onChange={(e) => setAsOf(e.target.value)} /></Field>
      </div>
      {r && db ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Stat label="Age" value={`${r.years} years, ${r.months} months, ${r.days} days`} />
          <Stat label="Total days" value={fmt(r.totalDays, 0)} />
          <Stat label="Total months" value={fmt(r.years * 12 + r.months, 0)} />
          <Stat label="Total weeks" value={fmt(Math.floor(r.totalDays / 7), 0)} />
          <Stat label="Next birthday in" value={`${r.nextBirthdayIn} days`} />
          <Stat label="Born on a" value={DAYS[db.getUTCDay()]} />
        </div>
      ) : <ErrorMsg msg="Enter a birth date that is not after the target date." />}
    </div>
  );
}

function Duration() {
  const [txt, setTxt] = useState('1:30\n2h 15m\n-0:20\n45m 30s');
  const lines = txt.split('\n').map((l) => l.trim()).filter(Boolean);
  const parsed = lines.map((l) => {
    const neg = l.startsWith('-');
    const v = parseDuration(neg ? l.slice(1) : l.replace(/^\+/, ''));
    return { l, v: v === null ? null : neg ? -v : v };
  });
  const bad = parsed.filter((p) => p.v === null);
  const total = parsed.reduce((s, p) => s + (p.v ?? 0), 0);
  return (
    <div className="space-y-4">
      <div className={cardCls}>
        <Field label="One duration per line (1:30, 2h 15m, 45m, 90s; prefix - to subtract; bare number = minutes)">
          <textarea className={`${inputCls} h-40 font-mono`} value={txt} onChange={(e) => setTxt(e.target.value)} />
        </Field>
      </div>
      {bad.length > 0 && <ErrorMsg msg={`Could not read: ${bad.map((b) => b.l).join(', ')}`} />}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Total" value={fmtDuration(total)} />
        <Stat label="Hours" value={fmt(total / 3600, 4)} />
        <Stat label="Minutes" value={fmt(total / 60, 2)} />
        <Stat label="Seconds" value={fmt(total, 0)} />
      </div>
    </div>
  );
}

export default function TimeCalcTool({ mode = 'timezone' }: { mode?: TimeCalcMode }) {
  switch (mode) {
    case 'timezone': return <Zone />;
    case 'workdays': return <Workdays />;
    case 'add-days': return <AddDays />;
    case 'age': return <Age />;
    default: return <Duration />;
  }
}
