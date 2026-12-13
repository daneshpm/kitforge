import { useEffect, useRef, useState } from 'react';
import type { ToolDefinition } from '../../types/tool';
import { downloadText, readFileAsText } from '../../utils/fileUtils';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { useCopy } from '../developer/useCopy';
import { ALL_SPECS } from './allSpecs';
import type { O, Opt } from './types';

const field = 'rounded-lg border text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 border-zinc-200 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-900';
const box = 'w-full rounded-xl border text-zinc-900 dark:text-zinc-100 border-zinc-200 bg-white p-3 font-mono text-xs leading-relaxed outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900';

function OptField({ o, v, set }: { o: Opt; v: unknown; set: (v: string | number | boolean) => void }) {
  if (o.type === 'check')
    return (
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={!!v} onChange={(e) => set(e.target.checked)} />
        {o.label}
      </label>
    );
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
      {o.label}
      {o.type === 'select' ? (
        <select className={field} value={String(v)} onChange={(e) => set(e.target.value)}>
          {o.choices?.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      ) : o.type === 'area' ? (
        <textarea className={field + ' font-mono'} rows={3} value={String(v)} onChange={(e) => set(e.target.value)} />
      ) : (
        <input
          className={field}
          type={o.type === 'number' ? 'number' : 'text'}
          value={String(v)}
          onChange={(e) => set(o.type === 'number' ? Number(e.target.value) : e.target.value)}
        />
      )}
    </label>
  );
}

const MAX_FILE = 10 * 1024 * 1024;
/** Reads a user-picked file as text, rejecting oversized or binary files with a readable message. */
async function loadText(f: File): Promise<string> {
  if (f.size > MAX_FILE) throw new Error(`${f.name} is larger than 10 MB. Paste a smaller sample instead.`);
  const t = await readFileAsText(f);
  if (t.slice(0, 4096).includes('\u0000')) throw new Error(`${f.name} does not look like a text file.`);
  return t;
}

export default function SpecTool({ tool, specId }: { tool: ToolDefinition; specId?: string }) {
  const spec = ALL_SPECS[specId ?? tool.id];
  const [a, setA] = useState(spec?.input?.sample ?? '');
  const [b, setB] = useState(spec?.input2?.sample ?? '');
  const [opts, setOpts] = useState<O>(() => Object.fromEntries((spec?.opts ?? []).map((o) => [o.key, o.def])));
  const [outRaw, setOut] = useState('');
  const [errRaw, setErr] = useState('');
  const [loadErr, setLoadErr] = useState('');
  const [nonce, setNonce] = useState(0);
  const { copied, copy } = useCopy();
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async (f: File | undefined) => {
    if (!f || !spec?.input) return;
    try {
      setA(await loadText(f));
      setLoadErr('');
    } catch (e) {
      setLoadErr(e instanceof Error ? e.message : String(e));
    }
  };
  useStagedFiles((files) => load(files[0]));

  // empty input is a neutral state, not an error
  const blank = !!spec?.input && !a.trim() && (!spec.input2 || !b.trim());

  useEffect(() => {
    if (!spec) return;
    if (blank) return;
    let dead = false;
    (async () => {
      try {
        const r = await spec.run(a, b, opts);
        if (!dead) {
          setOut(r);
          setErr('');
        }
      } catch (e) {
        if (!dead) {
          setErr(e instanceof Error ? e.message : String(e));
          setOut('');
        }
      }
    })();
    return () => {
      dead = true;
    };
    // nonce re-runs generators
  }, [a, b, opts, nonce, spec, blank]);

  const out = blank ? '' : outRaw;
  const err = blank ? '' : errRaw;

  if (!spec) return <p className="text-sm text-red-600">Tool not available.</p>;

  return (
    <div className="space-y-4">
      {spec.opts && spec.opts.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {spec.opts.map((o) => (
            <OptField key={o.key} o={o} v={opts[o.key]} set={(v) => setOpts((p) => ({ ...p, [o.key]: v }))} />
          ))}
        </div>
      )}
      <div className={spec.input && spec.input2 ? 'grid gap-4 lg:grid-cols-2' : 'grid gap-4'}>
        {spec.input && (
          <div>
            <div className="mb-1 flex items-center justify-between text-xs font-medium text-zinc-500">
              <span>{spec.input.label}</span>
              <span className="space-x-2">
                <button type="button" className="underline" onClick={() => fileRef.current?.click()}>
                  Load file
                </button>
                <button type="button" className="underline" onClick={() => setA('')}>
                  Clear
                </button>
              </span>
              <input
                ref={fileRef}
                type="file"
                className="hidden"
                onChange={async (e) => {
                  await load(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </div>
            <textarea aria-label={spec.input.label} className={box} rows={spec.input.rows ?? 10} value={a} onChange={(e) => { setA(e.target.value); setLoadErr(''); }} spellCheck={false} />
          </div>
        )}
        {spec.input2 && (
          <div>
            <div className="mb-1 text-xs font-medium text-zinc-500">{spec.input2.label}</div>
            <textarea aria-label={spec.input2.label} className={box} rows={spec.input2.rows ?? 10} value={b} onChange={(e) => setB(e.target.value)} spellCheck={false} />
          </div>
        )}
      </div>
      <div>
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-500">Output</span>
          <div className="flex gap-2">
            {spec.gen && (
              <button type="button" onClick={() => setNonce((n) => n + 1)} className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white">
                Regenerate
              </button>
            )}
            <button type="button" disabled={!out} onClick={() => copy(out)} className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium disabled:opacity-40 dark:border-zinc-700">
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              disabled={!out}
              onClick={() => downloadText(out, `${tool.id}.${spec.ext ?? 'txt'}`, spec.mime)}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium disabled:opacity-40 dark:border-zinc-700"
            >
              Download
            </button>
          </div>
        </div>
        {loadErr && (
          <div role="alert" className="mb-2 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {loadErr}
          </div>
        )}
        {err && (
          <div role="alert" className="mb-2 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {err}
          </div>
        )}
        <textarea aria-label="Output" readOnly className={box} rows={12} value={out} placeholder={spec.input && !a.trim() ? 'Paste or type input above to see the result' : 'Result appears here'} />
      </div>
    </div>
  );
}
