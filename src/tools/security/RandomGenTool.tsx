import { useMemo, useState } from 'react';
import { WORDS } from '../utilkit/wordlist';
import { randInt, randomString, toBase64, toHex, pick } from '../utilkit/rand';
import { CopyBtn, ErrorMsg, NumField, SelectField, Stat, btnCls, cardCls } from '../utilkit/kit';

export type RandGenMode = 'passphrase' | 'pin' | 'string' | 'hex' | 'base64';

const SETS = { alnum: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', numbers: '0123456789', 'upper+digits': 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 'with symbols': 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()-_=+[]{}' } as const;

export function genPin(len: number, avoidPatterns: boolean): string {
  for (let tries = 0; tries < 200; tries++) {
    const p = Array.from({ length: len }, () => randInt(10)).join('');
    if (!avoidPatterns) return p;
    const d = Array.from(p, Number);
    const allSame = d.every((x) => x === d[0]);
    const asc = d.every((x, i) => i === 0 || x === d[i - 1] + 1);
    const desc = d.every((x, i) => i === 0 || x === d[i - 1] - 1);
    if (!allSame && !asc && !desc) return p;
  }
  return Array.from({ length: len }, () => randInt(10)).join('');
}

export default function RandomGenTool({ mode = 'passphrase' }: { mode?: RandGenMode }) {
  const [len, setLen] = useState(mode === 'pin' ? 6 : mode === 'passphrase' ? 5 : mode === 'hex' ? 32 : 24);
  const [count, setCount] = useState(5);
  const [sep, setSep] = useState('-');
  const [capi, setCapi] = useState(true);
  const [num, setNum] = useState(false);
  const [avoid, setAvoid] = useState(true);
  const [set, setSet] = useState<keyof typeof SETS>('alnum');
  const [b64url, setB64url] = useState(false);
  const [n, setN] = useState(0);

  const out = useMemo(() => {
    void n;
    const L = Math.floor(len), C = Math.max(1, Math.min(100, Math.floor(count) || 1));
    if (!Number.isFinite(L) || L < 1 || L > 4096) return { list: [] as string[], err: 'Length must be between 1 and 4096.' };
    if (mode === 'passphrase' && L > 20) return { list: [], err: 'Use 1 to 20 words.' };
    if (mode === 'pin' && (L < 3 || L > 32)) return { list: [], err: 'PIN length must be 3 to 32.' };
    const list = Array.from({ length: C }, () => {
      switch (mode) {
        case 'passphrase': {
          const w = Array.from({ length: L }, () => { const x = pick(WORDS); return capi ? x[0].toUpperCase() + x.slice(1) : x; });
          if (num) w.push(String(randInt(100)));
          return w.join(sep);
        }
        case 'pin': return genPin(L, avoid);
        case 'hex': return toHex(crypto.getRandomValues(new Uint8Array(Math.ceil(L / 2)))).slice(0, L);
        case 'base64': {
          const b = toBase64(crypto.getRandomValues(new Uint8Array(L)));
          return b64url ? b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : b;
        }
        default: return randomString(L, SETS[set]);
      }
    });
    return { list, err: null as string | null };
  }, [mode, len, count, sep, capi, num, avoid, set, b64url, n]);

  const bits = mode === 'passphrase' ? Math.floor(len) * Math.log2(WORDS.length) + (num ? Math.log2(100) : 0)
    : mode === 'pin' ? Math.floor(len) * Math.log2(10) : mode === 'hex' ? Math.floor(len) * 4 : mode === 'base64' ? Math.floor(len) * 8 : Math.floor(len) * Math.log2(new Set(SETS[set]).size);
  const unit = mode === 'passphrase' ? 'Words' : mode === 'base64' ? 'Random bytes' : 'Length';

  return (
    <div className="space-y-4">
      <div className={`${cardCls} grid gap-3 sm:grid-cols-4`}>
        <NumField label={unit} value={len} onChange={setLen} min={1} />
        <NumField label="How many" value={count} onChange={setCount} min={1} max={100} />
        {mode === 'passphrase' && (<><div><label className="text-sm font-medium">Separator<input className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900" value={sep} maxLength={3} onChange={(e) => setSep(e.target.value)} /></label></div>
          <div className="flex flex-col justify-end gap-1 text-sm"><label><input type="checkbox" checked={capi} onChange={(e) => setCapi(e.target.checked)} /> Capitalize</label><label><input type="checkbox" checked={num} onChange={(e) => setNum(e.target.checked)} /> Add number</label></div></>)}
        {mode === 'pin' && <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" checked={avoid} onChange={(e) => setAvoid(e.target.checked)} /> Avoid 1234 / 0000 patterns</label>}
        {mode === 'string' && <SelectField label="Characters" value={set} onChange={setSet} options={Object.keys(SETS) as (keyof typeof SETS)[]} />}
        {mode === 'base64' && <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" checked={b64url} onChange={(e) => setB64url(e.target.checked)} /> URL-safe, no padding</label>}
      </div>
      <ErrorMsg msg={out.err} />
      {out.list.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3"><Stat label="Entropy per value" value={`${bits.toFixed(1)} bits`} /></div>
          <div className={`${cardCls} space-y-1`} data-testid="rand-list">
            {out.list.map((v, i) => <div key={i} className="flex items-center justify-between gap-2 font-mono text-sm"><span className="break-all" data-testid="rand-item">{v}</span><CopyBtn text={v} /></div>)}
          </div>
          <div className="flex gap-2"><button type="button" className={btnCls} onClick={() => setN(n + 1)}>Regenerate</button><CopyBtn text={out.list.join('\n')} label="Copy all" /></div>
        </>
      )}
    </div>
  );
}
