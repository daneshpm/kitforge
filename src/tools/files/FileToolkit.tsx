import { useMemo, useState } from 'react';
import JSZip from 'jszip';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, formatBytes, getFileExtension } from '../../utils/fileUtils';
import { ErrorMsg, Field, SelectField, Stat, btn2Cls, btnCls, cardCls, inputCls } from '../utilkit/kit';
import { MIME_TABLE, detectText, matchSig } from '../utilkit/fileTypes';

export type FileMode = 'hex' | 'rename' | 'duplicates' | 'compare' | 'mime' | 'size' | 'detect';

const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
export async function sha256(f: Blob): Promise<string> {
  return hex(await crypto.subtle.digest('SHA-256', await f.arrayBuffer()));
}

export interface RenameOpts { pattern: string; find: string; repl: string; useRegex: boolean; casing: string; start: number; pad: number }
const localDate = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export function applyRename(name: string, idx: number, o: RenameOpts): string {
  const dot = name.lastIndexOf('.');
  const base = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot + 1) : '';
  let b = base;
  if (o.find) {
    try {
      b = o.useRegex ? b.replace(new RegExp(o.find, 'g'), o.repl) : b.split(o.find).join(o.repl);
    } catch {
      /* invalid regex: leave unchanged */
    }
  }
  if (o.casing === 'lower') b = b.toLowerCase();
  else if (o.casing === 'upper') b = b.toUpperCase();
  else if (o.casing === 'kebab') b = b.trim().replace(/[\s_]+/g, '-').toLowerCase();
  const n = String(o.start + idx).padStart(o.pad, '0');
  const out = o.pattern.replace(/\{name\}/g, b).replace(/\{n\}/g, n).replace(/\{ext\}/g, ext).replace(/\{date\}/g, localDate());
  return (/\{ext\}/.test(o.pattern) || !ext ? out : `${out}.${ext}`).replace(/[\\/:*?"<>|]/g, '_');
}

function Hex() {
  const [file, setFile] = useState<File | null>(null);
  const [buf, setBuf] = useState<Uint8Array>(new Uint8Array());
  const [page, setPage] = useState(0);
  const [q, setQ] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [hit, setHit] = useState(-1);
  const PAGE = 4096;
  const load = async (fs: File[]) => {
    if (!fs[0]) return;
    setErr(null); setInfo(null); setHit(-1);
    try {
      setFile(fs[0]);
      setBuf(new Uint8Array(await fs[0].slice(0, 64 * 1024 * 1024).arrayBuffer()));
      setPage(0);
    } catch {
      setErr('Could not read the file.');
    }
  };
  useStagedFiles(load);
  const pages = Math.max(1, Math.ceil(buf.length / PAGE));
  const rows = useMemo(() => {
    const out: { off: string; hex: string; asc: string }[] = [];
    for (let o = page * PAGE; o < Math.min(buf.length, (page + 1) * PAGE); o += 16) {
      const s = buf.slice(o, o + 16);
      out.push({
        off: o.toString(16).padStart(8, '0'),
        hex: Array.from(s, (x) => x.toString(16).padStart(2, '0')).join(' ').padEnd(47, ' '),
        asc: Array.from(s, (x) => (x >= 32 && x < 127 ? String.fromCharCode(x) : '.')).join(''),
      });
    }
    return out;
  }, [buf, page]);
  const find = () => {
    const isHex = /^([0-9a-fA-F]{2}\s?)+$/.test(q.trim());
    const pat = isHex ? Array.from(q.replace(/\s+/g, '').match(/../g) ?? [], (h) => parseInt(h, 16)) : Array.from(new TextEncoder().encode(q));
    if (!pat.length) return;
    const from = hit + 1;
    for (let k = 0; k <= buf.length - pat.length; k++) {
      const i = (from + k) % Math.max(1, buf.length - pat.length + 1);
      let ok = true;
      for (let j = 0; j < pat.length; j++) if (buf[i + j] !== pat[j]) { ok = false; break; }
      if (ok) { setPage(Math.floor(i / PAGE)); setHit(i); setErr(null); setInfo(`Found at offset 0x${i.toString(16)} (${i}). Press Find again for the next match.`); return; }
    }
    setHit(-1); setInfo(null); setErr('Not found.');
  };
  return (
    <div className="space-y-4">
      <FileDropzone onFiles={load} label="Drop any file to view its bytes" compact />
      <ErrorMsg msg={err} />
      {info && <div role="status" className="text-sm text-emerald-600">{info}</div>}
      {file && (
        <div className={`${cardCls} space-y-3`}>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-medium">{file.name}</span>
            <span className="text-zinc-500">{formatBytes(file.size)}{file.size > buf.length ? ' (first 64 MB shown)' : ''}</span>
            <input className={`${inputCls} ml-auto w-56`} placeholder="Search text or hex (e.g. 89 50 4e)" value={q} onChange={(e) => { setQ(e.target.value); setHit(-1); }} onKeyDown={(e) => e.key === 'Enter' && find()} />
            <button type="button" className={btn2Cls} onClick={find}>Find</button>
          </div>
          <pre data-testid="hex-out" className="max-h-96 overflow-auto rounded-lg bg-zinc-100 p-3 font-mono text-xs leading-5 dark:bg-zinc-950">{rows.map((r) => `${r.off}  ${r.hex}  |${r.asc}|`).join('\n')}</pre>
          <div className="flex items-center gap-2 text-sm">
            <button type="button" className={btn2Cls} disabled={page === 0} onClick={() => setPage(page - 1)}>Prev</button>
            <span>Page {page + 1} / {pages}</span>
            <button type="button" className={btn2Cls} disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Rename() {
  const [files, setFiles] = useState<File[]>([]);
  const [o, setO] = useState<RenameOpts>({ pattern: '{name}-{n}', find: '', repl: '', useRegex: false, casing: 'none', start: 1, pad: 2 });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const add = (f: File[]) => setFiles((p) => [...p, ...f]);
  useStagedFiles(add);
  const names = files.map((f, i) => applyRename(f.name, i, o));
  const badRegex = (() => { if (!o.useRegex || !o.find) return false; try { new RegExp(o.find); return false; } catch { return true; } })();
  const dup = new Set(names.filter((n, i) => names.indexOf(n) !== i));
  const zip = async () => {
    setBusy(true);
    setErr(null);
    try {
      const z = new JSZip();
      files.forEach((f, i) => z.file(names[i], f));
      downloadBlob(await z.generateAsync({ type: 'blob' }), 'renamed-files.zip');
    } catch (e) {
      setErr(`Could not create ZIP: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };
  const set = <K extends keyof RenameOpts>(k: K, v: RenameOpts[K]) => setO({ ...o, [k]: v });
  return (
    <div className="space-y-4">
      <FileDropzone onFiles={add} multiple label="Drop the files to rename" compact />
      <div className={`${cardCls} grid gap-3 sm:grid-cols-3`}>
        <Field label="Pattern" hint="{name} {n} {ext} {date}"><input className={inputCls} value={o.pattern} onChange={(e) => set('pattern', e.target.value)} data-testid="rn-pattern" /></Field>
        <Field label="Find"><input className={inputCls} value={o.find} onChange={(e) => set('find', e.target.value)} /></Field>
        <Field label="Replace with"><input className={inputCls} value={o.repl} onChange={(e) => set('repl', e.target.value)} /></Field>
        <SelectField label="Case" value={o.casing} onChange={(v) => set('casing', v)} options={['none', 'lower', 'upper', 'kebab']} />
        <Field label="Start number"><input type="number" className={inputCls} value={o.start} onChange={(e) => set('start', Number(e.target.value) || 0)} /></Field>
        <Field label="Zero padding"><input type="number" className={inputCls} min={1} max={8} value={o.pad} onChange={(e) => set('pad', Math.max(1, Math.min(8, Number(e.target.value) || 1)))} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={o.useRegex} onChange={(e) => set('useRegex', e.target.checked)} />Find is a regular expression</label>
      </div>
      <ErrorMsg msg={err ?? (badRegex ? 'Invalid regular expression: names are left unchanged.' : dup.size ? 'Some new names are identical and would overwrite each other. Add {n} to the pattern.' : null)} />
      {files.length > 0 && (
        <div className={`${cardCls} space-y-2`}>
          <div className="max-h-72 overflow-auto text-sm" data-testid="rn-list">
            {files.map((f, i) => (
              <div key={i} className="flex justify-between gap-3 border-b border-zinc-100 py-1 dark:border-zinc-800"><span className="truncate text-zinc-500">{f.name}</span><span className="truncate font-mono">{names[i]}</span></div>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" className={btnCls} disabled={busy || dup.size > 0} onClick={zip}>{busy ? 'Zipping...' : 'Download renamed ZIP'}</button>
            <button type="button" className={btn2Cls} onClick={() => setFiles([])}>Clear</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Duplicates() {
  const [groups, setGroups] = useState<{ hash: string; files: File[] }[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [total, setTotal] = useState(0);
  const [err, setErr] = useState<string | null>(null);
  const run = async (files: File[]) => {
    setBusy(true);
    setErr(null);
    setTotal(files.length);
    try {
      const bySize = new Map<number, File[]>();
      for (const f of files) bySize.set(f.size, [...(bySize.get(f.size) ?? []), f]);
      const out: { hash: string; files: File[] }[] = [];
      for (const list of bySize.values()) {
        if (list.length < 2) continue;
        const byHash = new Map<string, File[]>();
        for (const f of list) {
          const h = await sha256(f);
          byHash.set(h, [...(byHash.get(h) ?? []), f]);
        }
        for (const [h, fs] of byHash) if (fs.length > 1) out.push({ hash: h, files: fs });
      }
      setGroups(out);
    } catch (e) {
      setErr(`Scan failed: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };
  useStagedFiles(run);
  const wasted = (groups ?? []).reduce((s, g) => s + g.files[0].size * (g.files.length - 1), 0);
  return (
    <div className="space-y-4">
      <FileDropzone onFiles={run} multiple label="Drop files to find duplicates by content" />
      {busy && <div role="status" className="text-sm text-zinc-500">Hashing files...</div>}
      <ErrorMsg msg={err} />
      {groups && !busy && (
        <>
          <div className="grid grid-cols-3 gap-3"><Stat label="Files scanned" value={total} /><Stat label="Duplicate groups" value={groups.length} /><Stat label="Space wasted" value={formatBytes(wasted)} /></div>
          {groups.length === 0 ? <div className={cardCls}>No duplicates found.</div> : groups.map((g) => (
            <div key={g.hash} className={cardCls} data-testid="dup-group">
              <div className="mb-1 font-mono text-xs text-zinc-500">SHA-256 {g.hash.slice(0, 16)}... / {formatBytes(g.files[0].size)}</div>
              {g.files.map((f, i) => <div key={i} className="text-sm">{f.name}</div>)}
            </div>
          ))}
        </>
      )}
    </div>
  );
}

function Compare() {
  const [a, setA] = useState<File | null>(null);
  const [b, setB] = useState<File | null>(null);
  const [res, setRes] = useState<{ same: boolean; diffAt: number; diffCount: number; ha: string; hb: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const run = async () => {
    if (!a || !b) return;
    setBusy(true);
    setErr(null);
    try {
      const x = new Uint8Array(await a.arrayBuffer());
      const y = new Uint8Array(await b.arrayBuffer());
      let diffAt = -1;
      let diffCount = Math.abs(x.length - y.length);
      const m = Math.min(x.length, y.length);
      for (let i = 0; i < m; i++) if (x[i] !== y[i]) { if (diffAt < 0) diffAt = i; diffCount++; }
      if (diffAt < 0 && x.length !== y.length) diffAt = m;
      setRes({ same: diffAt < 0, diffAt, diffCount, ha: await sha256(a), hb: await sha256(b) });
    } catch (e) {
      setErr(`Compare failed: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1">
          <div className="text-sm font-medium">File A</div>
          <FileDropzone compact onFiles={(fs) => { setA(fs[0] ?? null); setRes(null); }} label="Choose File A" />
          {a && <div className="text-xs text-zinc-500">{a.name} ({formatBytes(a.size)})</div>}
        </div>
        <div className="space-y-1">
          <div className="text-sm font-medium">File B</div>
          <FileDropzone compact onFiles={(fs) => { setB(fs[0] ?? null); setRes(null); }} label="Choose File B" />
          {b && <div className="text-xs text-zinc-500">{b.name} ({formatBytes(b.size)})</div>}
        </div>
      </div>
      <button type="button" className={btnCls} disabled={!a || !b || busy} onClick={run}>{busy ? 'Comparing...' : 'Compare'}</button>
      <ErrorMsg msg={err} />
      {res && (
        <div className={`${cardCls} space-y-2`}>
          <div className={`text-lg font-semibold ${res.same ? 'text-emerald-600' : 'text-red-600'}`} data-testid="cmp-result">{res.same ? 'Files are identical' : 'Files differ'}</div>
          {!res.same && <div className="text-sm">First difference at byte offset {res.diffAt} (0x{res.diffAt.toString(16)}). Differing bytes: {res.diffCount}. Sizes: {a?.size} vs {b?.size}.</div>}
          <div className="break-all font-mono text-xs text-zinc-500">A: {res.ha}<br />B: {res.hb}</div>
        </div>
      )}
    </div>
  );
}

function Mime() {
  const [q, setQ] = useState('');
  const t = q.trim().toLowerCase();
  const rows = MIME_TABLE.filter(([e, m]) => !t || (t.startsWith('.') ? e.includes(t) : e.includes(t) || m.includes(t)));
  return (
    <div className="space-y-4">
      <div className={cardCls}><Field label="Search by extension (.png) or MIME type (image/)"><input className={inputCls} value={q} onChange={(e) => setQ(e.target.value)} data-testid="mime-q" /></Field></div>
      <div className={`${cardCls} max-h-[28rem] overflow-auto`}>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-zinc-500"><th>Extension</th><th>MIME type</th></tr></thead>
          <tbody data-testid="mime-rows">{rows.map(([e, m], i) => <tr key={i}><td className="py-0.5 font-mono">{e}</td><td className="font-mono">{m}</td></tr>)}</tbody>
        </table>
        {rows.length === 0 && <div className="text-sm text-zinc-500">No matches.</div>}
      </div>
    </div>
  );
}

function SizeAnalyzer() {
  const [files, setFiles] = useState<File[]>([]);
  const add = (f: File[]) => setFiles((p) => [...p, ...f]);
  useStagedFiles(add);
  const total = files.reduce((s, f) => s + f.size, 0);
  const byType = useMemo(() => {
    const m = new Map<string, { n: number; size: number }>();
    for (const f of files) {
      const e = getFileExtension(f.name).replace(/^\./, '').toLowerCase() || '(none)';
      const c = m.get(e) ?? { n: 0, size: 0 };
      m.set(e, { n: c.n + 1, size: c.size + f.size });
    }
    return [...m.entries()].sort((a, b) => b[1].size - a[1].size);
  }, [files]);
  const top = [...files].sort((a, b) => b.size - a.size).slice(0, 15);
  return (
    <div className="space-y-4">
      <FileDropzone onFiles={add} multiple label="Drop files to analyze their sizes" compact />
      {files.length > 0 && (
        <>
          <div className="grid grid-cols-3 gap-3"><Stat label="Files" value={files.length} /><Stat label="Total size" value={formatBytes(total)} /><Stat label="Average" value={formatBytes(total / files.length)} /></div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className={cardCls}>
              <div className="mb-2 text-sm font-medium">Largest files</div>
              {top.map((f, i) => (
                <div key={i} className="mb-1 text-xs">
                  <div className="flex justify-between"><span className="truncate">{f.name}</span><span>{formatBytes(f.size)}</span></div>
                  <div className="h-1.5 rounded bg-zinc-200 dark:bg-zinc-800"><div className="h-full rounded bg-indigo-500" style={{ width: `${(f.size / (top[0].size || 1)) * 100}%` }} /></div>
                </div>
              ))}
            </div>
            <div className={cardCls}>
              <div className="mb-2 text-sm font-medium">By type</div>
              {byType.map(([e, c]) => (
                <div key={e} className="mb-1 text-xs">
                  <div className="flex justify-between"><span>.{e} ({c.n})</span><span>{formatBytes(c.size)} / {total ? ((c.size / total) * 100).toFixed(1) : 0}%</span></div>
                  <div className="h-1.5 rounded bg-zinc-200 dark:bg-zinc-800"><div className="h-full rounded bg-pink-500" style={{ width: `${total ? (c.size / total) * 100 : 0}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
          <button type="button" className={btn2Cls} onClick={() => setFiles([])}>Clear</button>
        </>
      )}
    </div>
  );
}

const TEXTISH = ['md', 'csv', 'log', 'js', 'ts', 'tsx', 'jsx', 'css', 'yaml', 'yml', 'py', 'java', 'sql', 'ini', 'xml', 'sh', 'php', 'vcf', 'ics', 'txt', 'html', 'htm', 'json', 'svg', 'pem'];
function Detect() {
  const [rows, setRows] = useState<{ name: string; size: number; kind: string; mime: string; ext: string; mismatch: boolean }[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const run = async (files: File[]) => {
    setErr(null);
    try {
      const out = [];
      for (const f of files) {
        const head = new Uint8Array(await f.slice(0, 4096).arrayBuffer());
        const sig = matchSig(head) ?? detectText(head);
        const ext = getFileExtension(f.name).replace(/^\./, '').toLowerCase().replace('jpeg', 'jpg').replace('tiff', 'tif');
        const se = sig?.ext ?? '';
        const ok =
          !sig || !ext || ext === se ||
          (se === 'zip' && ['docx', 'xlsx', 'pptx', 'jar', 'apk', 'epub', 'odt', 'ods', 'odp'].includes(ext)) ||
          (se === 'doc' && ['xls', 'ppt', 'msi'].includes(ext)) ||
          (se === 'mp4' && ['m4a', 'm4v', 'mov', '3gp'].includes(ext)) ||
          (se === 'txt' && TEXTISH.includes(ext)) ||
          (se === 'xml' && ['svg', 'gpx', 'kml', 'html'].includes(ext)) ||
          (se === 'ogg' && ['oga', 'ogv', 'opus'].includes(ext)) ||
          (se === 'webm' && ['mkv', 'weba'].includes(ext)) ||
          (se === 'html' && ext === 'htm') ||
          (se === 'ttf' && ext === 'otf');
        out.push({ name: f.name, size: f.size, kind: sig?.name ?? 'Unknown / binary', mime: sig?.mime ?? (f.type || 'application/octet-stream'), ext, mismatch: !ok });
      }
      setRows(out);
    } catch (e) {
      setErr(`Could not read file: ${(e as Error).message}`);
    }
  };
  useStagedFiles(run);
  return (
    <div className="space-y-4">
      <FileDropzone onFiles={run} multiple label="Drop files to detect their real type from content" />
      <ErrorMsg msg={err} />
      {rows.length > 0 && (
        <div className={`${cardCls} overflow-auto`}>
          <table className="w-full text-sm">
            <thead><tr className="text-left text-zinc-500"><th>File</th><th>Detected</th><th>MIME</th><th>Size</th><th>Extension</th></tr></thead>
            <tbody data-testid="detect-rows">
              {rows.map((r, i) => (
                <tr key={i} className="border-t border-zinc-100 dark:border-zinc-800">
                  <td className="py-1">{r.name}</td><td>{r.kind}</td><td className="font-mono text-xs">{r.mime}</td><td>{formatBytes(r.size)}</td>
                  <td className={r.mismatch ? 'font-semibold text-red-600' : 'text-emerald-600'}>{r.mismatch ? `Mismatch (.${r.ext})` : 'OK'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function FileToolkit({ mode = 'hex' }: { mode?: FileMode }) {
  switch (mode) {
    case 'hex': return <Hex />;
    case 'rename': return <Rename />;
    case 'duplicates': return <Duplicates />;
    case 'compare': return <Compare />;
    case 'mime': return <Mime />;
    case 'size': return <SizeAnalyzer />;
    default: return <Detect />;
  }
}
