import { useMemo, useRef, useState } from 'react';
import { readFileAsText } from '../../utils/fileUtils';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { parseJson } from './jsonSpecs';

const SAMPLE = '{"name":"KitForge","version":2,"tags":["a","b"],"owner":{"id":7,"active":true,"email":null},"items":[{"sku":"x1","qty":2},{"sku":"x2","qty":5}]}';

function Leaf({ v }: { v: unknown }) {
  if (v === null) return <span className="text-zinc-400">null</span>;
  if (typeof v === 'string') return <span className="text-emerald-600 dark:text-emerald-400">{JSON.stringify(v)}</span>;
  if (typeof v === 'number') return <span className="text-sky-600 dark:text-sky-400">{String(v)}</span>;
  return <span className="text-amber-600 dark:text-amber-400">{String(v)}</span>;
}

function matches(v: unknown, k: string, q: string): boolean {
  if (!q) return true;
  if (k.toLowerCase().includes(q)) return true;
  if (v && typeof v === 'object') return Object.entries(v).some(([kk, x]) => matches(x, kk, q));
  return String(v).toLowerCase().includes(q);
}

const PAGE = 200;

function Node({ k, v, path, q, open, gen }: { k: string; v: unknown; path: string; q: string; open: boolean | null; gen: number }) {
  const [lim, setLim] = useState(PAGE);
  if (!matches(v, k, q)) return null;
  const isObj = v !== null && typeof v === 'object';
  const label = <span className="text-indigo-600 dark:text-indigo-400">{k}</span>;
  if (!isObj)
    return (
      <div className="py-0.5 pl-4" title={path}>
        {label}: <Leaf v={v} />
      </div>
    );
  const entries = Object.entries(v as object);
  const arr = Array.isArray(v);
  return (
    <details key={gen} open={q ? true : (open ?? path.split('.').length <= 2)} className="pl-4">
      <summary className="cursor-pointer py-0.5" title={path}>
        {label} <span className="text-zinc-400">{arr ? `[${entries.length}]` : `{${entries.length}}`}</span>
      </summary>
      {entries.slice(0, q ? undefined : lim).map(([kk, x]) => (
        <Node key={kk} k={kk} v={x} path={`${path}.${kk}`} q={q} open={open} gen={gen} />
      ))}
      {!q && entries.length > lim && (
        <button type="button" className="ml-4 py-0.5 text-indigo-600 underline dark:text-indigo-400" onClick={() => setLim((n) => n + PAGE)}>
          Show {Math.min(PAGE, entries.length - lim)} more ({entries.length - lim} hidden)
        </button>
      )}
    </details>
  );
}

export default function JsonViewerTool() {
  const [text, setText] = useState(SAMPLE);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<boolean | null>(null);
  const [gen, setGen] = useState(0);
  const [loadErr, setLoadErr] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const load = async (f: File | undefined) => {
    if (!f) return;
    try {
      if (f.size > 10 * 1024 * 1024) throw new Error(`${f.name} is larger than 10 MB. Paste a smaller sample instead.`);
      const t = await readFileAsText(f);
      if (t.slice(0, 4096).includes('\u0000')) throw new Error(`${f.name} does not look like a text file.`);
      setText(t);
      setLoadErr('');
    } catch (e) {
      setLoadErr(e instanceof Error ? e.message : String(e));
    }
  };
  useStagedFiles((f) => load(f[0]));
  const parsed = useMemo(() => {
    try {
      if (!text.trim()) return { v: undefined, err: '', empty: true };
      return { v: parseJson(text), err: '', empty: false };
    } catch (e) {
      return { v: undefined, err: e instanceof Error ? e.message : String(e), empty: false };
    }
  }, [text]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div>
        <div className="mb-1 flex justify-between text-xs font-medium text-zinc-500">
          <span>JSON</span>
          <span className="space-x-2">
            <button type="button" className="underline" onClick={() => fileRef.current?.click()}>Load file</button>
            <button type="button" className="underline" onClick={() => { setText(''); setLoadErr(''); }}>Clear</button>
          </span>
          <input ref={fileRef} type="file" className="hidden" onChange={async (e) => { await load(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
        {loadErr && <div role="alert" className="mt-2 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{loadErr}</div>}
        <textarea aria-label="JSON" value={text} onChange={(e) => { setText(e.target.value); setLoadErr(''); }} rows={18} spellCheck={false} className="w-full rounded-xl border border-zinc-200 bg-white p-3 font-mono text-xs text-zinc-900 outline-none dark:text-zinc-100 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900" />
      </div>
      <div>
        <div className="mb-1 flex items-center gap-2">
          <input aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search keys or values" className="min-w-0 flex-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100" />
          <button type="button" className="rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs dark:border-zinc-700" onClick={() => { setOpen(true); setGen((g) => g + 1); }}>Expand all</button>
          <button type="button" className="rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs dark:border-zinc-700" onClick={() => { setOpen(false); setGen((g) => g + 1); }}>Collapse all</button>
        </div>
        {parsed.empty ? (
          <div className="rounded-xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500 dark:border-zinc-700">Paste JSON on the left to explore it as a tree.</div>
        ) : parsed.err ? (
          <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{parsed.err}</div>
        ) : (
          <div data-testid="tree" className="max-h-[30rem] overflow-auto rounded-xl border border-zinc-200 bg-white p-3 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-900">
            <Node k="root" v={parsed.v} path="$" q={q.trim().toLowerCase()} open={open} gen={gen} />
          </div>
        )}
      </div>
    </div>
  );
}
