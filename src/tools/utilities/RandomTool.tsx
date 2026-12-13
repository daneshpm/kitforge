import { useState } from 'react';
import { pick, randInt, shuffle } from '../utilkit/rand';
import { CopyBtn, ErrorMsg, Field, NumField, SelectField, btn2Cls, btnCls, cardCls, inputCls } from '../utilkit/kit';

export type RandomMode = 'name' | 'color' | 'picker' | 'dice' | 'coin';

const FIRST = ['Olivia', 'Liam', 'Emma', 'Noah', 'Ava', 'Elijah', 'Sophia', 'Lucas', 'Isabella', 'Mason', 'Mia', 'Ethan', 'Amelia', 'Aarav', 'Priya', 'Mateo', 'Sofia', 'Yuki', 'Hiro', 'Fatima', 'Omar', 'Chloe', 'Daniel', 'Grace', 'Henry', 'Ivy', 'Jack', 'Kavya', 'Leo', 'Nora', 'Arjun', 'Zara', 'Ravi', 'Anika', 'Diego', 'Lena', 'Marco', 'Nina', 'Oscar', 'Tara'];
const LAST = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Patel', 'Sharma', 'Kumar', 'Singh', 'Nguyen', 'Kim', 'Tanaka', 'Sato', 'Rossi', 'Muller', 'Silva', 'Costa', 'Ali', 'Khan', 'Cohen', 'Anderson', 'Taylor', 'Thomas', 'Moore', 'Clark', 'Lewis', 'Walker', 'Hall', 'Young', 'King', 'Wright', 'Lopez', 'Hill', 'Scott', 'Green'];

const toHex2 = (n: number) => n.toString(16).padStart(2, '0');
const randColor = () => `#${toHex2(randInt(256))}${toHex2(randInt(256))}${toHex2(randInt(256))}`;

function Names() {
  const [n, setN] = useState(10);
  const [names, setNames] = useState<string[]>([]);
  const gen = () => { const c = Math.max(1, Math.min(200, Math.floor(n) || 1)); setNames(Array.from({ length: c }, () => `${pick(FIRST)} ${pick(LAST)}`)); };
  return (
    <div className="space-y-4">
      <div className={`${cardCls} flex items-end gap-3`}>
        <div className="w-40"><NumField label="How many" value={n} onChange={setN} min={1} max={200} /></div>
        <button type="button" className={btnCls} onClick={gen}>Generate</button>
        <CopyBtn text={names.join('\n')} label="Copy all" />
      </div>
      {names.length > 0 && <ul className={`${cardCls} grid gap-1 sm:grid-cols-2`} data-testid="names">{names.map((x, i) => <li key={i}>{x}</li>)}</ul>}
    </div>
  );
}

function Colors() {
  const [cols, setCols] = useState(() => Array.from({ length: 12 }, randColor));
  const [locked, setLocked] = useState<Set<number>>(new Set());
  return (
    <div className="space-y-4">
      <button type="button" className={btnCls} onClick={() => setCols(cols.map((c, i) => (locked.has(i) ? c : randColor())))}>Generate new colors</button>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cols.map((c, i) => (
          <div key={i} className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700">
            <div className="h-24" style={{ background: c }} />
            <div className="flex items-center justify-between p-2 text-sm">
              <span className="font-mono" data-testid="hex">{c}</span>
              <span className="flex gap-1">
                <button type="button" className="text-xs underline" onClick={() => { const s = new Set(locked); if (s.has(i)) s.delete(i); else s.add(i); setLocked(s); }}>{locked.has(i) ? 'unlock' : 'lock'}</button>
                <CopyBtn text={c} />
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Picker() {
  const [txt, setTxt] = useState('Alice\nBob\nCharlie\nDiana\nEve');
  const [count, setCount] = useState(1);
  const [remove, setRemove] = useState(false);
  const [winners, setWinners] = useState<string[]>([]);
  const items = txt.split('\n').map((x) => x.trim()).filter(Boolean);
  const run = () => {
    const c = Math.max(1, Math.min(items.length, Math.floor(count) || 1));
    const w = shuffle(items).slice(0, c);
    setWinners(w);
    if (remove) { const left = [...items]; for (const x of w) left.splice(left.indexOf(x), 1); setTxt(left.join('\n')); }
  };
  return (
    <div className="space-y-4">
      <div className={`${cardCls} space-y-3`}>
        <Field label={`Items, one per line (${items.length})`}><textarea className={`${inputCls} h-40`} value={txt} onChange={(e) => setTxt(e.target.value)} /></Field>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-32"><NumField label="Pick" value={count} onChange={setCount} min={1} /></div>
          <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={remove} onChange={(e) => setRemove(e.target.checked)} />Remove picked</label>
          <button type="button" className={btnCls} disabled={items.length === 0} onClick={run}>Pick</button>
        </div>
      </div>
      {items.length === 0 && <ErrorMsg msg="Add at least one item." />}
      {winners.length > 0 && <div className={`${cardCls} text-xl font-semibold`} data-testid="winners">{winners.join(', ')}</div>}
    </div>
  );
}

function Dice() {
  const [count, setCount] = useState(2);
  const [sides, setSides] = useState('6');
  const [mod, setMod] = useState(0);
  const [rolls, setRolls] = useState<{ vals: number[]; total: number; mod: number }[]>([]);
  const roll = () => {
    const c = Math.max(1, Math.min(100, Math.floor(count) || 1));
    const vals = Array.from({ length: c }, () => randInt(Number(sides)) + 1);
    const m = Number.isFinite(mod) ? mod : 0;
    setRolls([{ vals, total: vals.reduce((a, b) => a + b, 0) + m, mod: m }, ...rolls].slice(0, 10));
  };
  return (
    <div className="space-y-4">
      <div className={`${cardCls} flex flex-wrap items-end gap-3`}>
        <div className="w-28"><NumField label="Dice" value={count} onChange={setCount} min={1} max={100} /></div>
        <div className="w-32"><SelectField label="Sides" value={sides} onChange={setSides} options={['4', '6', '8', '10', '12', '20', '100']} /></div>
        <div className="w-28"><NumField label="Modifier" value={mod} onChange={setMod} /></div>
        <button type="button" className={btnCls} onClick={roll}>Roll</button>
      </div>
      {rolls.length > 0 && (
        <div className={`${cardCls} space-y-2`}>
          <div className="text-4xl font-bold" data-testid="dice-total">{rolls[0].total}</div>
          <div className="text-sm text-zinc-500" data-testid="dice-vals">{rolls[0].vals.join(' + ')}{rolls[0].mod ? ` ${rolls[0].mod > 0 ? '+' : '-'} ${Math.abs(rolls[0].mod)}` : ''}</div>
          <div className="text-xs text-zinc-400">History: {rolls.slice(1).map((r) => r.total).join(', ')}</div>
        </div>
      )}
    </div>
  );
}

function Coin() {
  const [res, setRes] = useState<('Heads' | 'Tails')[]>([]);
  const flip = () => setRes([randInt(2) === 0 ? 'Heads' : 'Tails', ...res]);
  const h = res.filter((r) => r === 'Heads').length;
  return (
    <div className="space-y-4">
      <div className={`${cardCls} space-y-3 text-center`}>
        <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border-4 border-amber-500 bg-amber-100 text-lg font-bold text-amber-800" data-testid="coin">{res[0] ?? '?'}</div>
        <div className="flex justify-center gap-2">
          <button type="button" className={btnCls} onClick={flip}>Flip</button>
          <button type="button" className={btn2Cls} onClick={() => setRes([])}>Reset</button>
        </div>
        <div className="text-sm text-zinc-500" data-testid="coin-tally">Heads {h} / Tails {res.length - h} (total {res.length})</div>
      </div>
    </div>
  );
}

export default function RandomTool({ mode = 'name' }: { mode?: RandomMode }) {
  switch (mode) {
    case 'name': return <Names />;
    case 'color': return <Colors />;
    case 'picker': return <Picker />;
    case 'dice': return <Dice />;
    default: return <Coin />;
  }
}
